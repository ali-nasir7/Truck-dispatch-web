import 'server-only';
import { cache } from 'react';
import { z } from 'zod';
import type { RowDataPacket } from 'mysql2/promise';
import { execute, query, sqlDate, DbUnavailableError } from './db';

/**
 * Business contact settings editable from /admin and persisted in MySQL.
 * Every field is optional: empty values hide the related element on the site
 * instead of showing placeholder data.
 */

export const SOCIAL = {
  social_facebook: { label: 'Facebook', hosts: ['facebook.com', 'fb.com'], icon: 'facebook' },
  social_instagram: { label: 'Instagram', hosts: ['instagram.com'], icon: 'instagram' },
  social_linkedin: { label: 'LinkedIn', hosts: ['linkedin.com'], icon: 'linkedin' },
  social_x: { label: 'X (Twitter)', hosts: ['x.com', 'twitter.com'], icon: 'x' },
  social_youtube: { label: 'YouTube', hosts: ['youtube.com', 'youtu.be'], icon: 'youtube' },
  social_tiktok: { label: 'TikTok', hosts: ['tiktok.com'], icon: 'tiktok' },
} as const;
export type SocialKey = keyof typeof SOCIAL;

export const DEFAULT_SETTINGS = {
  business_email: '',
  business_phone: '',
  business_address: '',
  business_hours: '',
  lead_email: '',
  mc_number: '',
  usdot_number: '',
  cta_note: '',
  footer_note: '',
  social_facebook: '',
  social_instagram: '',
  social_linkedin: '',
  social_x: '',
  social_youtube: '',
  social_tiktok: '',
  updated_at: '',
};
export type Settings = typeof DEFAULT_SETTINGS;
export type SettingsKey = keyof Settings;

type Row = RowDataPacket & { data: string; updated_at: Date };

/** Cached per request. Falls back to defaults if the DB is unavailable. */
export const getSettings = cache(async (): Promise<Settings> => {
  try {
    const rows = await query<Row>('SELECT data, updated_at FROM site_settings WHERE id = 1');
    const row = rows[0];
    if (!row) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(row.data) as Partial<Settings>;
    const out = { ...DEFAULT_SETTINGS };
    for (const k of Object.keys(out) as SettingsKey[]) {
      const v = parsed[k];
      if (typeof v === 'string') out[k] = v;
    }
    out.updated_at = new Date(row.updated_at).toISOString();
    return out;
  } catch (err) {
    if (!(err instanceof DbUnavailableError)) console.error('[settings] read failed:', (err as Error).message);
    return { ...DEFAULT_SETTINGS };
  }
});

export async function saveSettings(clean: Omit<Settings, 'updated_at'>): Promise<void> {
  const data = JSON.stringify(clean);
  await execute(
    'INSERT INTO site_settings (id, data, updated_at) VALUES (1, ?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data), updated_at = VALUES(updated_at)',
    [data, sqlDate()],
  );
}

export function socialLinks(s: Settings): { key: SocialKey; label: string; icon: string; url: string }[] {
  return (Object.keys(SOCIAL) as SocialKey[])
    .filter((k) => s[k] !== '')
    .map((k) => ({ key: k, label: SOCIAL[k].label, icon: SOCIAL[k].icon, url: s[k] }));
}

export function hoursLines(s: Settings): string[] {
  return s.business_hours.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
}

// ------------------------------------------------------------------ Validation

const stripControl = (v: string, multiline: boolean) => {
  let out = v.replace(/\0/g, '').replace(/<[^>]*>/g, '');
  if (multiline) {
    out = out.replace(/\r\n?/g, '\n').replace(/[^\P{C}\n]+/gu, '').replace(/\n{3,}/g, '\n\n');
  } else {
    out = out.replace(/[\p{C}\s]+/gu, ' ');
  }
  return out.trim();
};

const text = (max: number, multiline = false) =>
  z.string().optional().default('').transform((v) => stripControl(v, multiline).slice(0, max));

const optionalEmail = (label: string) =>
  text(254).transform((v) => v.toLowerCase()).refine((v) => v === '' || z.string().email().safeParse(v).success, `${label} must be a valid email address.`);

const social = (key: SocialKey) =>
  text(300)
    .transform((v) => (v === '' || /^https?:\/\//i.test(v) ? v : `https://${v}`).replace(/^http:\/\//i, 'https://'))
    .refine((v) => {
      if (v === '') return true;
      try {
        const u = new URL(v);
        const host = u.hostname.toLowerCase().replace(/^(www\.|m\.)/, '');
        return (SOCIAL[key].hosts as readonly string[]).includes(host);
      } catch {
        return false;
      }
    }, `${SOCIAL[key].label} must be a link to ${SOCIAL[key].hosts[0]}.`);

export const settingsSchema = z.object({
  business_email: optionalEmail('Business email'),
  lead_email: optionalEmail('Lead notification email'),
  business_phone: text(32).refine((v) => {
    if (v === '') return true;
    const digits = v.replace(/\D/g, '');
    return /^[0-9+().\-\s]+(?:\s*(?:ext\.?|x)\s*\d{1,6})?$/i.test(v) && digits.length >= 10 && digits.length <= 15;
  }, 'Phone must contain 10–15 digits, e.g. (555) 123-4567.'),
  business_address: text(240, true),
  business_hours: text(400, true).refine((v) => v.split('\n').length <= 8, 'Please keep business hours to 8 lines or fewer.'),
  mc_number: text(20)
    .transform((v) => v.toUpperCase().replace(/^MC\s*-?\s*/, ''))
    .refine((v) => v === '' || /^\d{4,8}$/.test(v), 'MC number should be 4–8 digits (with or without the “MC” prefix).'),
  usdot_number: text(20)
    .transform((v) => v.replace(/^(US)?DOT\s*#?\s*/i, ''))
    .refine((v) => v === '' || /^\d{4,8}$/.test(v), 'USDOT number should be 4–8 digits.'),
  cta_note: text(160),
  footer_note: text(280),
  social_facebook: social('social_facebook'),
  social_instagram: social('social_instagram'),
  social_linkedin: social('social_linkedin'),
  social_x: social('social_x'),
  social_youtube: social('social_youtube'),
  social_tiktok: social('social_tiktok'),
});
