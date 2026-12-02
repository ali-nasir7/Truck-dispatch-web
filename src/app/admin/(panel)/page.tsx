import { requireAdmin } from '@/lib/auth';
import { env } from '@/lib/env';
import { mailConfigured } from '@/lib/mailer';
import { getSettings } from '@/lib/settings';
import { SettingsForm } from './SettingsForm';

export const metadata = { title: 'Business settings' };

export default async function SettingsPage() {
  const session = await requireAdmin();
  const settings = await getSettings();
  const smtpReady = mailConfigured(settings.lead_email);
  return (
    <>
      <header className="admin-head">
        <div>
          <h1>Business settings</h1>
          <p className="admin-muted">These details appear across the public website: header, footer, contact page and calls to action. Leave a field empty to hide it.</p>
        </div>
      </header>
      <div className={`admin-alert ${smtpReady ? 'admin-alert--ok' : 'admin-alert--warn'}`}>
        {smtpReady ? (
          <>Email delivery is configured. Form submissions are sent to <strong>{settings.lead_email || env.contactEmail()}</strong> and saved under Leads.</>
        ) : (
          <>Email delivery is <strong>not configured</strong> (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, CONTACT_EMAIL). Submissions are still saved under Leads, and visitors are told the notification is delayed.</>
        )}
      </div>
      <SettingsForm initial={settings} csrf={session.csrf} />
    </>
  );
}
