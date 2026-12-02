import { redirect } from 'next/navigation';
import { Logo } from '@/components/brand/Logo';
import { adminConfigured, getSession, loginCsrf } from '@/lib/auth';
import { isDbConfigured } from '@/lib/env';
import { LoginForm } from './LoginForm';

export const metadata = { title: 'Sign in' };

export default async function LoginPage() {
  let session = null;
  if (isDbConfigured()) {
    try {
      session = await getSession();
    } catch {
      session = null;
    }
  }
  if (session) redirect('/admin');

  const problems: string[] = [];
  if (!adminConfigured()) problems.push('ADMIN_USERNAME and ADMIN_PASSWORD are not set on the server.');
  if (!isDbConfigured()) problems.push('Database credentials (DB_NAME, DB_USER, DB_PASSWORD) are not set on the server.');

  return (
    <main className="admin-login">
      <div className="admin-login__card">
        <Logo className="logo logo--dark admin-login__logo" />
        <h1>Admin sign in</h1>
        <p className="admin-muted">Manage business contact details shown on jthauling2llc.com.</p>
        {problems.length > 0 && (
          <div className="admin-alert admin-alert--error" role="alert">
            <strong>Setup needed:</strong>
            <ul>{problems.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        )}
        <LoginForm csrf={await loginCsrf()} />
      </div>
    </main>
  );
}
