import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { env } from './env';
import { clientIp, hmac, rateClear, rateCount, rateHit, safeEqual, sha256, userAgentHash } from './security';

/**
 * Single-admin authentication against ADMIN_USERNAME / ADMIN_PASSWORD.
 * No database: the session is a signed, HttpOnly, SameSite=Strict cookie.
 * The signature includes a hash of the current credentials, so changing the
 * password or username immediately invalidates every existing session.
 */

const SESSION_MS = 8 * 60 * 60 * 1000;
export const LOGIN_MAX = 5;
export const LOGIN_WINDOW = 15 * 60;
const GLOBAL_MAX = 50;

const isProd = process.env.NODE_ENV === 'production';
export const SESSION_COOKIE = isProd ? '__Host-jt_admin' : 'jt_admin';

export function adminConfigured(): boolean {
  return env.adminUsername() !== '' && env.adminPassword() !== '';
}

/**
 * `bcrypt:<base64>` is a bcrypt hash with no `$` characters. Next.js expands
 * `$NAME` inside env values, which silently corrupts a raw `$2b$…` hash.
 */
function adminPasswordHash(stored: string): string {
  if (!stored.startsWith('bcrypt:')) return stored;
  return Buffer.from(stored.slice(7), 'base64').toString('utf8');
}

/** Constant-time credential check. Supports plain or bcrypt-hashed passwords. */
export async function verifyCredentials(username: string, password: string): Promise<boolean> {
  if (!adminConfigured()) return false;
  const userOk = safeEqual(env.adminUsername(), username);
  const stored = adminPasswordHash(env.adminPassword());
  const passOk = /^\$2[aby]\$\d{2}\$/.test(stored) ? await bcrypt.compare(password, stored) : safeEqual(stored, password);
  return userOk && passOk;
}

/** Seconds the client must wait before another login attempt, or null. */
export async function loginLockedFor(): Promise<number | null> {
  const ip = await clientIp();
  const perIp = rateCount('login', ip, LOGIN_WINDOW);
  if (perIp.count >= LOGIN_MAX) return perIp.retryAfter;
  const global = rateCount('login-global', 'all', LOGIN_WINDOW);
  if (global.count >= GLOBAL_MAX) return global.retryAfter;
  return null;
}

export async function recordLoginFailure(): Promise<void> {
  rateHit('login', await clientIp(), LOGIN_WINDOW);
  rateHit('login-global', 'all', LOGIN_WINDOW);
}

const credentialStamp = () => sha256(`${env.adminUsername()}|${env.adminPassword()}`);

function sign(payload: string): string {
  return hmac(`session|${payload}|${credentialStamp()}`);
}

export async function createSession(username: string): Promise<void> {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + SESSION_MS, ua: (await userAgentHash()).slice(0, 16) }),
  ).toString('base64url');
  rateClear('login', await clientIp());
  const jar = await cookies();
  jar.set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_MS / 1000,
  });
}

export type AdminSession = { username: string; csrf: string };

/** Returns the current admin session or null. Never throws for a bad cookie. */
export async function getSession(): Promise<AdminSession | null> {
  if (!adminConfigured()) return null;
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  if (!raw || raw.length > 600) return null;
  const [payload, sig] = raw.split('.');
  if (!payload || !sig || !safeEqual(sign(payload), sig)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { u: string; exp: number; ua: string };
    if (typeof data.exp !== 'number' || data.exp < Date.now()) return null;
    if (!safeEqual(data.ua ?? '', (await userAgentHash()).slice(0, 16))) return null;
    return { username: String(data.u), csrf: hmac(`csrf|${sig}`) };
  } catch {
    return null;
  }
}

/** Use at the top of every protected page and server action. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getSession();
  if (!session) redirect('/admin/login');
  return session;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  // __Host- cookies are only accepted with Secure + Path=/, so the expiring
  // cookie must repeat the original attributes or browsers ignore it.
  jar.set(SESSION_COOKIE, '', { httpOnly: true, secure: isProd, sameSite: 'strict', path: '/', maxAge: 0, expires: new Date(0) });
}

/** CSRF token for the login form (pre-session): bound to the user agent and hour. */
export async function loginCsrf(offsetHours = 0): Promise<string> {
  const hour = Math.floor(Date.now() / 3_600_000) - offsetHours;
  return hmac(`login|${await userAgentHash()}|${hour}`);
}

export async function checkLoginCsrf(token: unknown): Promise<boolean> {
  if (typeof token !== 'string') return false;
  return safeEqual(token, await loginCsrf(0)) || safeEqual(token, await loginCsrf(1));
}
