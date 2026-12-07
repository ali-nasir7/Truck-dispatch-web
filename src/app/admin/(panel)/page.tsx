import { requireAdmin } from '@/lib/auth';
import { env } from '@/lib/env';
import { mailConfigured } from '@/lib/mailer';
import { getSettingsFresh } from '@/lib/settings';
import { storageMode } from '@/lib/store';
import { SettingsForm } from './SettingsForm';

export const metadata = { title: 'Business settings' };

export default async function SettingsPage() {
  const session = await requireAdmin();
  const settings = await getSettingsFresh();
  const smtpReady = mailConfigured(settings.lead_email);
  const storage = storageMode();
  return (
    <>
      <header className="admin-head">
        <h1>Business settings</h1>
        <p className="admin-muted">Business name, logo and contact details used across the website. Changes go live as soon as you save. Leave an optional field empty to hide it.</p>
      </header>
      {storage === 'none' && (
        <div className="admin-alert admin-alert--error">
          <strong>Storage is not connected, so changes cannot be saved yet.</strong> In Vercel open <strong>Storage → Create → Blob</strong>, connect it to this project, then redeploy.
        </div>
      )}
      {storage === 'local' && (
        <div className="admin-alert admin-alert--warn">Local development mode: settings are saved to <code>.data/settings.json</code> on this computer.</div>
      )}
      <div className={`admin-alert ${smtpReady ? 'admin-alert--ok' : 'admin-alert--warn'}`}>
        {smtpReady ? (
          <>Email is configured. Contact form and Dispatch Fit submissions are emailed to <strong>{settings.lead_email || env.contactEmail()}</strong>.</>
        ) : (
          <>Email is <strong>not configured</strong> (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, CONTACT_EMAIL). Until it is, website forms tell visitors to call or email you directly.</>
        )}
      </div>
      <SettingsForm initial={settings} csrf={session.csrf} />
    </>
  );
}
