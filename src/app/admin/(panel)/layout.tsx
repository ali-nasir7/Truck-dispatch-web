import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { Icon } from '@/components/ui/Icon';
import { requireAdmin } from '@/lib/auth';
import { getSettingsFresh } from '@/lib/settings';
import { logoutAction } from '../actions';

/** Every page under this layout requires an authenticated admin session. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const s = await getSettingsFresh();
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link href="/admin" className="admin-side__brand" aria-label="Admin home">
          <Logo name={s.business_name} logoUrl={s.logo_url} showName={s.show_name_with_logo === '1'} tagline="Admin" />
        </Link>
        <nav aria-label="Admin">
          <ul className="admin-nav">
            <li>
              <Link href="/admin" className="admin-side__link" aria-current="page"><Icon name="settings" />Business settings</Link>
            </li>
          </ul>
        </nav>
        <div className="admin-side__foot">
          <a className="admin-side__link" href="/" target="_blank" rel="noopener"><Icon name="external" />View website</a>
          <p className="admin-side__user">Signed in as <strong>{session.username}</strong></p>
          <form action={logoutAction}>
            <input type="hidden" name="_csrf" value={session.csrf} />
            <button type="submit" className="admin-side__link admin-side__logout"><Icon name="logout" />Sign out</button>
          </form>
        </div>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
