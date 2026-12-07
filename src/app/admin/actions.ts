'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  adminConfigured,
  checkLoginCsrf,
  createSession,
  destroySession,
  getSession,
  loginLockedFor,
  recordLoginFailure,
  verifyCredentials,
} from '@/lib/auth';
import { safeEqual } from '@/lib/security';
import { DEFAULT_SETTINGS, SETTINGS_TAG, getSettingsFresh, saveSettings, settingsSchema, type Settings } from '@/lib/settings';
import { StorageNotConfiguredError, deleteLogo, uploadLogo } from '@/lib/store';

// ------------------------------------------------------------------ Login
export type LoginState = { error: string | null };

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!(await checkLoginCsrf(form.get('_csrf')))) return { error: 'Your session expired. Please reload the page and try again.' };
  if (!adminConfigured()) return { error: 'Admin access is not configured on the server (ADMIN_USERNAME and ADMIN_PASSWORD).' };

  const wait = await loginLockedFor();
  if (wait !== null) return { error: `Too many failed attempts. Please wait ${Math.ceil(wait / 60)} minute(s) and try again.` };

  const username = String(form.get('username') ?? '').trim().slice(0, 100);
  const password = String(form.get('password') ?? '').slice(0, 200);
  if (!(await verifyCredentials(username, password))) {
    await recordLoginFailure();
    await new Promise((r) => setTimeout(r, 250 + Math.random() * 250)); // blunt brute force
    return { error: 'Incorrect username or password.' };
  }
  await createSession(username);
  redirect('/admin');
}

export async function logoutAction(form: FormData): Promise<void> {
  const session = await getSession();
  if (session && safeEqual(String(form.get('_csrf') ?? ''), session.csrf)) await destroySession();
  redirect('/admin/login');
}

// --------------------------------------------------------------- Settings
export type SettingsState = {
  status: 'idle' | 'saved' | 'error';
  message: string;
  errors: Partial<Record<keyof Settings | 'logo', string>>;
  values: Settings;
};

const MAX_LOGO_BYTES = 1.5 * 1024 * 1024;

/** Detects the real image type from file bytes (never trusts the filename). */
function inspectLogo(bytes: Buffer): { ext: string; contentType: string } | string {
  if (bytes.length > MAX_LOGO_BYTES) return 'Logo must be 1.5 MB or smaller.';
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: 'png', contentType: 'image/png' };
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { ext: 'jpg', contentType: 'image/jpeg' };
  if (bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP') return { ext: 'webp', contentType: 'image/webp' };
  const head = bytes.subarray(0, 2048).toString('utf8').replace(/^﻿/, '').trimStart().toLowerCase();
  if (head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))) {
    const all = bytes.toString('utf8').toLowerCase();
    if (/<script|javascript:|\son\w+\s*=|<foreignobject|<iframe|<embed|<object/.test(all)) return 'This SVG contains scripts or embedded content and cannot be used.';
    return { ext: 'svg', contentType: 'image/svg+xml' };
  }
  return 'Logo must be a PNG, JPG, WebP or SVG image.';
}

export async function saveSettingsAction(prev: SettingsState, form: FormData): Promise<SettingsState> {
  const session = await getSession();
  if (!session) redirect('/admin/login');
  if (!safeEqual(String(form.get('_csrf') ?? ''), session.csrf)) {
    return { ...prev, status: 'error', message: 'Your session token expired. Nothing was saved; please reload and try again.' };
  }

  const raw: Record<string, string> = {};
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const v = form.get(key);
    if (typeof v === 'string') raw[key] = v;
  }
  const parsed = settingsSchema.safeParse(raw);
  const errors: SettingsState['errors'] = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const k = issue.path[0] as keyof Settings;
      errors[k] ??= issue.message;
    }
  }

  // Logo: optional upload or removal.
  const current = await getSettingsFresh();
  let logoUrl = current.logo_url;
  let newLogo: { bytes: Buffer; ext: string; contentType: string } | null = null;
  const file = form.get('logo');
  if (file && typeof file === 'object' && 'arrayBuffer' in file && file.size > 0) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const info = inspectLogo(bytes);
    if (typeof info === 'string') errors.logo = info;
    else newLogo = { bytes, ...info };
  }

  if (!parsed.success || Object.keys(errors).length) {
    return { status: 'error', message: 'Some fields need attention. Nothing was saved.', errors, values: { ...prev.values, ...raw } as Settings };
  }

  try {
    const oldLogo = current.logo_url;
    if (newLogo) logoUrl = await uploadLogo(newLogo);
    else if (form.get('remove_logo')) logoUrl = '';
    const saved = await saveSettings({ ...parsed.data, logo_url: logoUrl });
    if (oldLogo && oldLogo !== logoUrl) await deleteLogo(oldLogo);

    // Publish immediately: purge cached settings and every public page.
    revalidateTag(SETTINGS_TAG);
    revalidatePath('/', 'layout');
    return { status: 'saved', message: 'Saved. The website is already showing your changes.', errors: {}, values: saved };
  } catch (err) {
    console.error('[admin] save settings failed:', (err as Error).message);
    const message =
      err instanceof StorageNotConfiguredError
        ? 'Storage is not connected, so nothing was saved. In Vercel, open Storage → Create → Blob and connect it to this project, then redeploy.'
        : 'Settings could not be saved because storage did not respond. Please try again.';
    return { ...prev, status: 'error', message, errors: {} };
  }
}
