import 'server-only';
import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import type { RowDataPacket } from 'mysql2/promise';
import { env } from './env';
import { execute, query, sqlDate } from './db';
import { clientIp, hmac, rateClear, rateCount, rateHit, safeEqual, sha256, userAgentHash } from './security';

/**
 * Single-admin authentication against ADMIN_USERNAME / ADMIN_PASSWORD.
 * Credentials are read only on the server. Sessions are random 256-bit IDs
 * stored hashed in MySQL, carried in an HttpOnly, SameSite=Strict cookie.
 */

const IDLE_MS = 30 * 60 * 1000;
const ABSOLUTE_MS = 8 * 60 * 60 * 1000;
export const LOGIN_MAX = 5;
export const LOGIN_WINDOW = 15 * 60;
const GLOBAL_MAX = 50;

const isProd = process.env.NODE_ENV === 'production';
export const SESSION_COOKIE = isProd ? '__Host-jt_admin' : 'jt_admin';

export function adminConfigured(): boolean {
  return env.adminUsername() !== '' && env.adminPassword() !== '';
}

/** Constant-time credential check. Supports plain or bcrypt-hashed passwords. */
export async function verifyCredentials(username: string, password: string): Promise<boolean> {
  if (!adminConfigured()) return false;
  const userOk = safeEqual(env.adminUsername(), username);
  const stored = env.adminPassword();
  let passOk: boolean;
  if (/^\$2[aby]\$\d{2}\$/.test(stored)) {
    passOk = await bcrypt.compare(password, stored);
  } else {
    passOk = safeEqual(stored, password);
  }
  return userOk && passOk;
}

/** Seconds the client must wait before another login attempt, or null. */
export async function loginLockedFor(): Promise<number | null> {
  const ip = await clientIp();
  const perIp = await rateCount('login', ip, LOGIN_WINDOW);
  if (perIp.count >= LOGIN_MAX) return perIp.retryAfter;
  const global = await rateCount('login-global', 'all', LOGIN_WINDOW);
  if (global.count >= GLOBAL_MAX) return global.retryAfter;
  return null;
}

export async function recordLoginFailure(): Promise<void> {
  const ip = await clientIp();
  await rateHit('login', ip);
  await rateHit('login-global', 'all');
}

export async function createSession(username: string): Promise<void> {
  const id = randomBytes(32).toString('base64url');
  const now = new Date();
  await execute(
    'INSERT INTO admin_sessions (id_hash, username, ua_hash, created_at, last_seen, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
    [sha256(id), username, await userAgentHash(), sqlDate(now), sqlDate(now), sqlDate(new Date(now.getTime() + ABSOLUTE_MS))],
  );
  await rateClear('login', await clientIp());
  const jar = await cookies();
  jar.set(SESSION_COOKIE, id, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    path: '/',
    maxAge: ABSOLUTE_MS / 1000,
  });
  // Housekeeping: drop expired sessions.
  await execute('DELETE FROM admin_sessions WHERE expires_at < ?', [sqlDate()]);
}

type SessionRow = RowDataPacket & { username: string; ua_hash: string; last_seen: Date; expires_at: Date };

export type AdminSession = { username: string; csrf: string };

/** Returns the current admin session or null. Never throws for a bad cookie. */
export async function getSession(): Promise<AdminSession | null> {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (!id || id.length > 100) return null;
  const idHash = sha256(id);
  const rows = await query<SessionRow>('SELECT username, ua_hash, last_seen, expires_at FROM admin_sessions WHERE id_hash = ?', [idHash]);
  const row = rows[0];
  if (!row) return null;
  const now = Date.now();
  const expired = new Date(row.expires_at).getTime() < now || now - new Date(row.last_seen).getTime() > IDLE_MS;
  const uaOk = safeEqual(row.ua_hash, await userAgentHash());
  if (expired || !uaOk || !adminConfigured()) {
    await execute('DELETE FROM admin_sessions WHERE id_hash = ?', [idHash]);
    return null;
  }
  await execute('UPDATE admin_sessions SET last_seen = ? WHERE id_hash = ?', [sqlDate(), idHash]);
  // CSRF token derived from the session: no extra storage, rotates with the session.
  return { username: row.username, csrf: hmac(`csrf|${idHash}`) };
}

/** Use at the top of every protected page and server action. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getSession();
  if (!session) redirect('/admin/login');
  return session;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (id) await execute('DELETE FROM admin_sessions WHERE id_hash = ?', [sha256(id)]);
  jar.delete(SESSION_COOKIE);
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
