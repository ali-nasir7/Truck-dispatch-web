'use server';

import { revalidatePath } from 'next/cache';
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
import { DbUnavailableError, execute } from '@/lib/db';
import { isDbConfigured } from '@/lib/env';
import { safeEqual } from '@/lib/security';
import { DEFAULT_SETTINGS, saveSettings, settingsSchema, type Settings } from '@/lib/settings';

// ------------------------------------------------------------------ Login
export type LoginState = { error: string | null };

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!(await checkLoginCsrf(form.get('_csrf')))) return { error: 'Your session expired. Please reload the page and try again.' };
  if (!adminConfigured()) return { error: 'Admin access is not configured on the server (ADMIN_USERNAME and ADMIN_PASSWORD).' };
  if (!isDbConfigured()) return { error: 'The database is not configured on the server (DB_NAME, DB_USER, DB_PASSWORD).' };

  try {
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
  } catch (err) {
    console.error('[admin] login error:', (err as Error).message);
    return { error: err instanceof DbUnavailableError ? 'The database is not configured.' : 'Could not sign in because the database is unreachable. Please try again.' };
  }
  redirect('/admin');
}

export async function logoutAction(form: FormData): Promise<void> {
  const session = await getSession();
  if (session && safeEqual(String(form.get('_csrf') ?? ''), session.csrf)) {
    await destroySession();
  }
  redirect('/admin/login');
}

// --------------------------------------------------------------- Settings
export type SettingsState = {
  status: 'idle' | 'saved' | 'error';
  message: string;
  errors: Partial<Record<keyof Settings, string>>;
  values: Settings;
};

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
  if (!parsed.success) {
    const errors: SettingsState['errors'] = {};
    for (const issue of parsed.error.issues) {
      const k = issue.path[0] as keyof Settings;
      errors[k] ??= issue.message;
    }
    return { status: 'error', message: 'Some fields need attention. Nothing was saved.', errors, values: { ...prev.values, ...raw } as Settings };
  }

  try {
    await saveSettings(parsed.data);
  } catch (err) {
    console.error('[admin] save settings failed:', (err as Error).message);
    return { ...prev, status: 'error', message: 'Settings could not be saved because the database is unreachable.', errors: {} };
  }
  // Refresh every public page that shows contact details.
  revalidatePath('/', 'layout');
  return {
    status: 'saved',
    message: 'Settings saved. The public website now shows your changes.',
    errors: {},
    values: { ...parsed.data, updated_at: new Date().toISOString() },
  };
}

// ------------------------------------------------------------------ Leads
export async function deleteLeadAction(form: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect('/admin/login');
  if (!safeEqual(String(form.get('_csrf') ?? ''), session.csrf)) redirect('/admin/leads?error=csrf');
  const id = Number(form.get('id'));
  if (Number.isSafeInteger(id) && id > 0) {
    await execute('DELETE FROM leads WHERE id = ?', [id]);
  }
  revalidatePath('/admin/leads');
  redirect('/admin/leads?deleted=1');
}
