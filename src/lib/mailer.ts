import 'server-only';
import nodemailer from 'nodemailer';
import { env } from './env';

/**
 * SMTP delivery via nodemailer, configured only from environment variables.
 * Reports success only when the SMTP server accepted the message.
 */

export type MailResult = { ok: true } | { ok: false; error: 'not_configured' | 'delivery_failed' };

const isEmail = (v: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v);

export function mailRecipient(override: string): string {
  if (override && isEmail(override)) return override;
  const c = env.contactEmail();
  return isEmail(c) ? c : '';
}

export function mailConfigured(override = ''): boolean {
  const s = env.smtp();
  return Boolean(s.host && s.port > 0 && isEmail(s.from) && mailRecipient(override));
}

export async function sendMail(opts: {
  subject: string;
  html: string;
  text: string;
  replyTo?: { email: string; name: string };
  recipientOverride?: string;
  fromName?: string;
}): Promise<MailResult> {
  const s = env.smtp();
  const to = mailRecipient(opts.recipientOverride ?? '');
  if (!mailConfigured(opts.recipientOverride ?? '')) {
    console.warn('[mail] Not sent: SMTP_HOST, SMTP_PORT, SMTP_USER/SMTP_FROM and CONTACT_EMAIL are required.');
    return { ok: false, error: 'not_configured' };
  }
  const secure = s.secure ? s.secure === 'ssl' || s.secure === 'true' : s.port === 465;
  const transport = nodemailer.createTransport({
    host: s.host,
    port: s.port,
    secure,
    requireTLS: !secure && s.port === 587,
    auth: s.user ? { user: s.user, pass: s.password } : undefined,
    connectionTimeout: 15_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  try {
    await transport.sendMail({
      from: { name: opts.fromName || s.fromName || 'Website', address: s.from },
      to,
      replyTo: opts.replyTo && isEmail(opts.replyTo.email) ? { name: opts.replyTo.name, address: opts.replyTo.email } : undefined,
      subject: opts.subject,
      text: opts.text,
      html: opts.html,
    });
    return { ok: true };
  } catch (err) {
    console.error('[mail] Delivery failed:', (err as Error).message);
    return { ok: false, error: 'delivery_failed' };
  } finally {
    transport.close();
  }
}

const esc = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Email-client-safe HTML + plain-text rendering of a lead. */
export function renderLead(business: string, heading: string, intro: string, rows: [string, string][], siteUrl: string): { html: string; text: string } {
  const filled = rows.filter(([, v]) => v !== '');
  const when = new Date().toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' }) + ' ET';
  const htmlRows = filled
    .map(
      ([k, v]) =>
        `<tr><th align="left" valign="top" style="padding:10px 16px 10px 0;font:600 12px/1.4 Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#874F41;white-space:nowrap;border-bottom:1px solid #eadfcd">${esc(k)}</th>` +
        `<td style="padding:10px 0;font:15px/1.5 Arial,sans-serif;color:#10262E;border-bottom:1px solid #eadfcd">${esc(v).replace(/\n/g, '<br>')}</td></tr>`,
    )
    .join('');
  const html =
    `<!doctype html><html><body style="margin:0;background:#f6efe3;padding:24px">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:6px;overflow:hidden">` +
    `<tr><td style="background:#10262E;padding:20px 24px;border-bottom:4px solid #E64833;font:700 18px Arial,sans-serif;color:#FBE9D0;letter-spacing:.04em">${esc(business.toUpperCase())} &mdash; ${esc(heading)}</td></tr>` +
    `<tr><td style="padding:20px 24px 4px;font:15px/1.5 Arial,sans-serif;color:#244855">${esc(intro)}</td></tr>` +
    `<tr><td style="padding:8px 24px 24px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${htmlRows}</table></td></tr>` +
    `<tr><td style="padding:14px 24px;background:#FBE9D0;font:12px/1.5 Arial,sans-serif;color:#874F41">Sent from ${esc(siteUrl)} on ${esc(when)}. Reply to this email to answer the sender directly.</td></tr>` +
    `</table></body></html>`;
  const text = `${business} — ${heading}\n\n${intro}\n\n${filled.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nSent from ${siteUrl} on ${when}\n`;
  return { html, text };
}
