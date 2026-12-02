import 'server-only';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { headers } from 'next/headers';
import { env } from './env';
import { execute, query, sqlDate } from './db';
import type { RowDataPacket } from 'mysql2/promise';

// ---------------------------------------------------------------- Secrets
let processSecret: string | null = null;

/**
 * Signing secret. Prefers APP_SECRET; otherwise derives one from other
 * server-only secrets so a missing variable never weakens tokens to a known
 * value. As a last resort, a random per-process key is used (tokens then
 * reset on restart, which fails safe).
 */
export function appSecret(): string {
  const configured = env.appSecret();
  if (configured.length >= 32) return configured;
  const material = env.adminPassword() + '|' + env.db().password + '|' + env.smtp().password;
  if (material.replace(/\|/g, '').length >= 12) {
    return createHash('sha256').update('jt-derived-secret|' + material).digest('hex');
  }
  processSecret ??= randomBytes(32).toString('hex');
  return processSecret;
}

export function hmac(value: string): string {
  return createHmac('sha256', appSecret()).update(value).digest('hex');
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

/** Constant-time string comparison (hashes both sides to equalise length). */
export function safeEqual(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

// ---------------------------------------------------------------- Request
export async function clientIp(): Promise<string> {
  const h = await headers();
  // Hostinger runs the app behind its own proxy, which sets X-Forwarded-For.
  const fwd = h.get('x-forwarded-for');
  if (fwd) {
    const first = fwd.split(',')[0]?.trim();
    if (first) return first;
  }
  return h.get('x-real-ip') ?? '0.0.0.0';
}

export async function userAgentHash(): Promise<string> {
  const h = await headers();
  return sha256(h.get('user-agent') ?? '');
}

/** Rejects cross-site form posts. Browsers send Origin on every POST. */
export async function isSameOrigin(): Promise<boolean> {
  const h = await headers();
  const origin = h.get('origin');
  const host = (h.get('x-forwarded-host') ?? h.get('host') ?? '').toLowerCase();
  if (!origin || origin === 'null') {
    const referer = h.get('referer');
    if (!referer) return true; // non-browser clients still need a valid signed token
    try {
      return new URL(referer).host.toLowerCase() === host;
    } catch {
      return false;
    }
  }
  try {
    return new URL(origin).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- Rate limiting
type CountRow = RowDataPacket & { n: number; oldest: Date | null };

export async function rateCount(bucket: string, key: string, windowSec: number): Promise<{ count: number; retryAfter: number }> {
  const since = sqlDate(new Date(Date.now() - windowSec * 1000));
  const rows = await query<CountRow>(
    'SELECT COUNT(*) AS n, MIN(created_at) AS oldest FROM rate_hits WHERE bucket = ? AND key_hash = ? AND created_at > ?',
    [bucket, hmac(key), since],
  );
  const row = rows[0];
  const count = Number(row?.n ?? 0);
  const oldest = row?.oldest ? new Date(row.oldest).getTime() : Date.now();
  const retryAfter = Math.max(1, Math.ceil((oldest + windowSec * 1000 - Date.now()) / 1000));
  return { count, retryAfter };
}

export async function rateHit(bucket: string, key: string): Promise<void> {
  await execute('INSERT INTO rate_hits (bucket, key_hash, created_at) VALUES (?, ?, ?)', [bucket, hmac(key), sqlDate()]);
  // Opportunistic cleanup of entries older than a day.
  if (Math.random() < 0.02) {
    await execute('DELETE FROM rate_hits WHERE created_at < ?', [sqlDate(new Date(Date.now() - 86_400_000))]);
  }
}

export async function rateClear(bucket: string, key: string): Promise<void> {
  await execute('DELETE FROM rate_hits WHERE bucket = ? AND key_hash = ?', [bucket, hmac(key)]);
}

// ---------------------------------------------------------------- Form tokens
const TOKEN_MIN_AGE = 3; // seconds: humans don't complete forms faster
const TOKEN_MAX_AGE = 6 * 60 * 60;

/** Stateless signed token binding a form name to its issue time. */
export function issueFormToken(form: string): string {
  const ts = Math.floor(Date.now() / 1000);
  const nonce = randomBytes(8).toString('hex');
  return `${ts}.${nonce}.${hmac(`${form}|${ts}|${nonce}`)}`;
}

export type TokenProblem = 'invalid' | 'too_fast' | 'expired' | null;

export function checkFormToken(form: string, token: unknown): TokenProblem {
  if (typeof token !== 'string') return 'invalid';
  const [ts, nonce, sig] = token.split('.');
  if (!ts || !nonce || !sig || !/^\d+$/.test(ts)) return 'invalid';
  if (!safeEqual(hmac(`${form}|${ts}|${nonce}`), sig)) return 'invalid';
  const age = Math.floor(Date.now() / 1000) - Number(ts);
  if (age < TOKEN_MIN_AGE) return 'too_fast';
  if (age > TOKEN_MAX_AGE) return 'expired';
  return null;
}
