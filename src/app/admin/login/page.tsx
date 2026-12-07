import { redirect } from 'next/navigation';
import { Logo } from '@/components/brand/Logo';
import { adminConfigured, getSession, loginCsrf } from '@/lib/auth';
import { getSettingsFresh } from '@/lib/settings';
import { LoginForm } from './LoginForm';

export const metadata = { title: 'Sign in' };

export default async function LoginPage() {
  if (await getSession()) redirect('/admin');
  const s = await getSettingsFresh();
  return (
    <main className="admin-login">
      <div className="admin-login__card">
        <Logo className="brand-logo--dark" name={s.business_name} logoUrl={s.logo_url} showName={s.show_name_with_logo === '1'} />
        <h1>Admin sign in</h1>
        <p className="admin-muted">Manage the business name, logo and contact details shown on the website.</p>
        {!adminConfigured() && (
          <div className="admin-alert admin-alert--error" role="alert">
            <strong>Setup needed:</strong> ADMIN_USERNAME and ADMIN_PASSWORD are not set on the server.
          </div>
        )}
        <LoginForm csrf={await loginCsrf()} />
      </div>
    </main>
  );
}
