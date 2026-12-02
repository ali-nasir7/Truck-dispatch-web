import 'server-only';
import { z } from 'zod';
import { fitOptions, label, labels, type OptionGroup } from '@/content/fit-options';
import { execute, sqlDate, DbUnavailableError } from './db';
import { env } from './env';
import { renderLead, sendMail } from './mailer';
import { checkFormToken, clientIp, hmac, isSameOrigin, rateCount, rateHit } from './security';
import { getSettings } from './settings';

/**
 * Public lead pipeline (contact form + Dispatch Fit):
 * same-origin → signed token / time trap → honeypot → rate limit →
 * validation → save to MySQL → SMTP notification.
 */

export type LeadKind = 'contact' | 'fit';
export type LeadResponse = { ok: boolean; message: string; errors?: Record<string, string>; status: number };

const RATE_MAX = 5;
const RATE_WINDOW = 15 * 60;

// ------------------------------------------------------------------ Schemas
const clean = (v: string, multiline = false) => {
  let out = v.replace(/\0/g, '').replace(/<[^>]*>/g, '');
  out = multiline
    ? out.replace(/\r\n?/g, '\n').replace(/[^\P{C}\n]+/gu, '').replace(/\n{3,}/g, '\n\n')
    : out.replace(/[\p{C}\s]+/gu, ' ');
  return out.trim();
};
const str = (max: number, multiline = false) =>
  z.preprocess((v) => (typeof v === 'string' ? v : ''), z.string()).transform((v) => clean(v, multiline).slice(0, max));

const keysOf = (g: OptionGroup) => Object.keys(fitOptions[g]) as [string, ...string[]];
const one = (g: OptionGroup) => z.preprocess((v) => (typeof v === 'string' && keysOf(g).includes(v) ? v : ''), z.string());
const many = (g: OptionGroup, max = 10) =>
  z.preprocess(
    (v) => {
      const arr = Array.isArray(v) ? v : typeof v === 'string' && v ? v.split(',') : [];
      return [...new Set(arr.filter((x): x is string => typeof x === 'string' && keysOf(g).includes(x)))].slice(0, max);
    },
    z.array(z.string()),
  );

const identity = {
  name: str(80).refine((v) => v.length >= 2, 'Please enter your name.'),
  company: str(120),
  email: str(254).transform((v) => v.toLowerCase()).refine((v) => z.string().email().safeParse(v).success, 'Please enter a valid email address.'),
  phone: str(32).refine((v) => {
    const d = v.replace(/\D/g, '');
    return /^[0-9+().\-\s]+$/.test(v) && d.length >= 10 && d.length <= 15;
  }, 'Please enter a phone number with area code.'),
  mc: str(24).refine((v) => v === '' || /^(?:(?:MC|US\s*DOT|DOT)\s*[-#]?\s*)?\d{4,8}$/i.test(v), 'Enter an MC or USDOT number, e.g. MC-123456.'),
};

export const contactSchema = z.object({
  ...identity,
  equipment: one('equipment'),
  contact_method: one('contact_method'),
  message: str(3000, true).refine((v) => v.length >= 10, 'Please tell us a little more (at least 10 characters).'),
});

export const fitSchema = z
  .object({
    ...identity,
    equipment: many('equipment', 6).refine((v) => v.length > 0, 'Choose at least one equipment type.'),
    operation: one('operation').refine((v) => v !== '', 'Tell us if you are an owner-operator or a fleet.'),
    fleet_size: one('fleet_size'),
    authority: one('authority'),
    base_state: one('states').refine((v) => v !== '', 'Choose the state you usually pick up from.'),
    base_city: str(80),
    deadhead: one('deadhead'),
    run_type: many('run_type', 3),
    regions: many('regions', 6).refine((v) => v.length > 0, 'Pick at least one region, or choose “Anywhere”.'),
    lanes: str(300),
    home_time: one('home_time'),
    prefs: many('prefs', 6),
    notes: str(1500, true),
    contact_method: one('contact_method').refine((v) => v !== '', 'Choose how you would like us to contact you.'),
    best_time: one('best_time'),
  })
  .superRefine((d, ctx) => {
    if (d.operation === 'fleet' && !d.fleet_size) ctx.addIssue({ code: 'custom', path: ['fleet_size'], message: 'Choose your fleet size.' });
  })
  .transform((d) => ({ ...d, fleet_size: d.operation === 'fleet' ? d.fleet_size : '' }));

export type ContactLead = z.infer<typeof contactSchema>;
export type FitLead = z.infer<typeof fitSchema>;

// ------------------------------------------------------------------ Compose
function composeContact(d: ContactLead): { subject: string; rows: [string, string][] } {
  return {
    subject: `Website inquiry: ${d.name}`,
    rows: [
      ['Name', d.name], ['Company', d.company], ['Email', d.email], ['Phone', d.phone], ['MC / USDOT', d.mc],
      ['Equipment', label('equipment', d.equipment)], ['Preferred contact', label('contact_method', d.contact_method)],
      ['Message', d.message],
    ],
  };
}

export function fitBase(d: Pick<FitLead, 'base_city' | 'base_state'>): string {
  return [d.base_city, label('states', d.base_state)].filter(Boolean).join(', ');
}

function composeFit(d: FitLead): { subject: string; rows: [string, string][] } {
  const operation = [label('operation', d.operation), label('fleet_size', d.fleet_size)].filter(Boolean).join(' · ');
  const contact = [label('contact_method', d.contact_method), label('best_time', d.best_time)].filter(Boolean).join(' · ');
  return {
    subject: `Dispatch Fit: ${d.name} · ${labels('equipment', d.equipment)}`,
    rows: [
      ['Name', d.name], ['Company', d.company], ['Email', d.email], ['Phone', d.phone], ['MC / USDOT', d.mc],
      ['Preferred contact', contact], ['Equipment', labels('equipment', d.equipment)], ['Operation', operation],
      ['Authority', label('authority', d.authority)], ['Home base / pickup', fitBase(d)], ['Deadhead radius', label('deadhead', d.deadhead)],
      ['Run type', labels('run_type', d.run_type)], ['Preferred regions', labels('regions', d.regions)], ['Specific lanes', d.lanes],
      ['Home time', label('home_time', d.home_time)], ['Preferences', labels('prefs', d.prefs)], ['Notes', d.notes],
    ],
  };
}

// ------------------------------------------------------------------ Handle
function fail(status: number, message: string, errors?: Record<string, string>): LeadResponse {
  return { ok: false, status, message, errors };
}

export async function handleLead(kind: LeadKind, input: Record<string, unknown>): Promise<LeadResponse> {
  if (!(await isSameOrigin())) return fail(403, 'This form must be submitted from our website.');

  const token = checkFormToken(kind, input._token);
  if (token === 'invalid' || token === 'expired') return fail(419, 'This form has expired. Please refresh the page and try again.');
  if (token === 'too_fast') return fail(422, 'That was quick! Please take a moment to review your details and submit again.');

  // Honeypot: a field hidden from people. Bots that fill it are rejected.
  if (typeof input.website === 'string' && input.website.trim() !== '') return fail(422, 'We could not accept this submission.');

  const parsed = (kind === 'fit' ? fitSchema : contactSchema).safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      errors[key] ??= issue.message;
    }
    return fail(422, 'Please check the highlighted fields.', errors);
  }
  const data = parsed.data;

  const ip = await clientIp();
  try {
    const { count, retryAfter } = await rateCount('lead', ip, RATE_WINDOW);
    if (count >= RATE_MAX) {
      return fail(429, `Too many submissions from your network. Please try again in ${Math.ceil(retryAfter / 60)} minute(s), or contact us directly.`);
    }
    await rateHit('lead', ip);
  } catch (err) {
    if (!(err instanceof DbUnavailableError)) console.error('[lead] rate limit check failed:', (err as Error).message);
  }

  const settings = await getSettings();
  const composed = kind === 'fit' ? composeFit(data as FitLead) : composeContact(data as ContactLead);

  // 1) Persist first so a lead is never lost, even if email fails.
  let leadId: number | null = null;
  try {
    const res = await execute(
      'INSERT INTO leads (kind, name, email, phone, company, payload, delivery, ip_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [kind, data.name, data.email, data.phone, data.company, JSON.stringify(data), 'pending', hmac(ip), sqlDate()],
    );
    leadId = res.insertId;
  } catch (err) {
    console.error('[lead] could not save lead:', (err as Error).message);
  }

  // 2) Email notification.
  const heading = kind === 'fit' ? 'Dispatch Fit profile' : 'New website inquiry';
  const intro = kind === 'fit' ? 'A carrier completed the Dispatch Fit questionnaire on the website.' : 'A carrier sent a message through the contact form.';
  const { html, text } = renderLead(heading, intro, composed.rows, env.siteUrl);
  const mail = await sendMail({
    subject: composed.subject,
    html,
    text,
    replyTo: { email: data.email, name: data.name },
    recipientOverride: settings.lead_email,
  });

  if (leadId !== null) {
    await execute('UPDATE leads SET delivery = ? WHERE id = ?', [mail.ok ? 'sent' : mail.error, leadId]).catch(() => undefined);
  }

  const direct = [settings.business_phone && `call ${settings.business_phone}`, settings.business_email && `email ${settings.business_email}`]
    .filter(Boolean)
    .join(' or ');
  const directSentence = direct ? ` If it’s urgent, please ${direct}.` : '';

  if (mail.ok) {
    return {
      ok: true,
      status: 200,
      message:
        kind === 'fit'
          ? 'Your Dispatch Fit profile is on its way to our dispatch team. We will reach out by your preferred contact method.'
          : 'Thanks, your message has been sent. We will get back to you soon.',
    };
  }
  if (leadId !== null) {
    // Saved in our system, but the email notification did not go out. Say exactly that.
    return {
      ok: true,
      status: 202,
      message: `We received your ${kind === 'fit' ? 'profile' : 'message'} and saved it for our team. Our email notification is delayed, so a reply may take a little longer.${directSentence}`,
    };
  }
  return fail(503, `We could not submit your ${kind === 'fit' ? 'profile' : 'message'} right now, so nothing was sent.${directSentence || ' Please try again shortly.'}`);
}
