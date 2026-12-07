import 'server-only';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { headers } from 'next/headers';
import { env } from './env';

// ---------------------------------------------------------------- Secrets
let processSecret: string | null = null;

/**
 * Signing secret. Prefers APP_SECRET; otherwise derives one from other
 * server-only secrets so a missing variable never weakens tokens to a known
 * value. As a last resort a random per-process key is used (tokens then reset
 * on restart, which fails safe).
 */
export function appSecret(): string {
  const configured = env.appSecret();
  if (configured.length >= 32) return configured;
  const material = env.adminPassword() + '|' + env.smtp().password + '|' + env.blobToken();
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
  return timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
}

// ---------------------------------------------------------------- Request
export async function clientIp(): Promise<string> {
  const h = await headers();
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
  const source = origin && origin !== 'null' ? origin : h.get('referer');
  if (!source) return true; // non-browser clients still need a valid signed token
  try {
    return new URL(source).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- Rate limiting
/**
 * In-memory sliding-window limiter (no database). Limits are per server
 * instance, which still stops bursts and password guessing from one client;
 * the signed-token time trap, honeypot and login delay add further friction.
 */
const buckets = new Map<string, number[]>();

function hits(bucket: string, key: string, windowSec: number): number[] {
  const id = `${bucket}:${hmac(key).slice(0, 32)}`;
  const now = Date.now();
  const list = (buckets.get(id) ?? []).filter((t) => t > now - windowSec * 1000);
  buckets.set(id, list);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.length || v[v.length - 1]! < now - 86_400_000) buckets.delete(k);
  }
  return list;
}

export function rateCount(bucket: string, key: string, windowSec: number): { count: number; retryAfter: number } {
  const list = hits(bucket, key, windowSec);
  const oldest = list[0] ?? Date.now();
  return { count: list.length, retryAfter: Math.max(1, Math.ceil((oldest + windowSec * 1000 - Date.now()) / 1000)) };
}

export function rateHit(bucket: string, key: string, windowSec: number): void {
  hits(bucket, key, windowSec).push(Date.now());
}

export function rateClear(bucket: string, key: string): void {
  buckets.delete(`${bucket}:${hmac(key).slice(0, 32)}`);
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
