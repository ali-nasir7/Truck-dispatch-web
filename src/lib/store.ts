import 'server-only';
import fs from 'node:fs/promises';
import path from 'node:path';
import { del, list, put } from '@vercel/blob';
import { env } from './env';

/**
 * Persistent storage without a database.
 *
 * - Production (Vercel): Vercel Blob. Each save writes a new, uniquely named
 *   object and deletes the old one, so readers never get a stale CDN copy.
 * - Hostinger / local: a JSON file and logos in DATA_DIR (default .data/; logos served by /api/logo).
 *
 * Without BLOB_READ_WRITE_TOKEN on Vercel, writes fail with a clear message
 * (the deployed filesystem is read-only), so nothing is silently lost.
 */

const SETTINGS_PREFIX = 'site/settings-';
const LOGO_PREFIX = 'site/logo-';
// DATA_DIR lets hosts like Hostinger keep saved settings outside the app folder,
// which is replaced on every redeploy. Defaults to ./.data.
const LOCAL_DIR = path.resolve(process.env.DATA_DIR?.trim() || path.join(process.cwd(), '.data'));
const LOCAL_SETTINGS = path.join(LOCAL_DIR, 'settings.json');
export const LOCAL_UPLOADS = path.join(LOCAL_DIR, 'uploads');

export class StorageNotConfiguredError extends Error {
  constructor() {
    super('Storage is not configured. Connect a Vercel Blob store to this project (BLOB_READ_WRITE_TOKEN).');
    this.name = 'StorageNotConfiguredError';
  }
}

export function storageMode(): 'blob' | 'local' | 'none' {
  if (env.blobToken()) return 'blob';
  // Vercel's filesystem is read-only, so local files only work off-Vercel.
  return process.env.VERCEL ? 'none' : 'local';
}

/** Returns the stored settings object, or null when nothing has been saved yet. */
export async function readSettingsRaw(): Promise<Record<string, unknown> | null> {
  const mode = storageMode();
  if (mode === 'blob') {
    const { blobs } = await list({ prefix: SETTINGS_PREFIX, limit: 20, token: env.blobToken() });
    if (!blobs.length) return null;
    const latest = [...blobs].sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt))[0]!;
    // Each version has a unique URL, so caching the response is always correct.
    const res = await fetch(latest.url, { cache: 'force-cache' });
    if (!res.ok) throw new Error(`Settings read failed: HTTP ${res.status}`);
    return (await res.json()) as Record<string, unknown>;
  }
  if (mode === 'local') {
    try {
      return JSON.parse(await fs.readFile(LOCAL_SETTINGS, 'utf8')) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
  return null;
}

export async function writeSettingsRaw(data: Record<string, unknown>): Promise<void> {
  const mode = storageMode();
  const json = JSON.stringify(data, null, 2);
  if (mode === 'blob') {
    const token = env.blobToken();
    const { blobs: old } = await list({ prefix: SETTINGS_PREFIX, limit: 50, token });
    await put(`${SETTINGS_PREFIX}${Date.now()}.json`, json, {
      access: 'public',
      addRandomSuffix: true,
      contentType: 'application/json',
      cacheControlMaxAge: 31536000,
      token,
    });
    if (old.length) await del(old.map((b) => b.url), { token });
    return;
  }
  if (mode === 'local') {
    await fs.mkdir(LOCAL_DIR, { recursive: true });
    await fs.writeFile(LOCAL_SETTINGS, json);
    return;
  }
  throw new StorageNotConfiguredError();
}

/** Stores a logo image and returns its public URL. */
export async function uploadLogo(file: { bytes: Buffer; ext: string; contentType: string }): Promise<string> {
  const mode = storageMode();
  const name = `${Date.now()}.${file.ext}`;
  if (mode === 'blob') {
    const blob = await put(`${LOGO_PREFIX}${name}`, file.bytes, {
      access: 'public',
      addRandomSuffix: true,
      contentType: file.contentType,
      cacheControlMaxAge: 31536000,
      token: env.blobToken(),
    });
    return blob.url;
  }
  if (mode === 'local') {
    await fs.mkdir(LOCAL_UPLOADS, { recursive: true });
    await fs.writeFile(path.join(LOCAL_UPLOADS, `logo-${name}`), file.bytes);
    return `/api/logo/logo-${name}`;
  }
  throw new StorageNotConfiguredError();
}

/** Removes a previously uploaded logo (best effort). */
export async function deleteLogo(url: string): Promise<void> {
  if (!url) return;
  try {
    if (storageMode() === 'blob' && /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(url)) {
      await del(url, { token: env.blobToken() });
    } else if (storageMode() === 'local' && /^\/api\/logo\/logo-[\w.-]+$/.test(url)) {
      await fs.unlink(path.join(LOCAL_UPLOADS, path.basename(url)));
    }
  } catch (err) {
    console.warn('[store] could not delete old logo:', (err as Error).message);
  }
}
