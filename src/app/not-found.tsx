import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { Icon } from '@/components/ui/Icon';
import { Picture } from '@/components/ui/Picture';
import { getSettings } from '@/lib/settings';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default async function NotFound() {
  const s = await getSettings();
  return (
    <main className="lost">
      <div className="lost__media" aria-hidden="true"><Picture img="fog" sizes="100vw" decorative /></div>
      <div className="container-x" style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
        <Link href="/" aria-label={`${s.business_name} home`}><Logo name={s.business_name} logoUrl={s.logo_url} showName={s.show_name_with_logo === '1'} /></Link>
        <p className="lost__code">ERROR 404 · ROAD CLOSED</p>
        <h1 className="lost__title">Wrong <br />exit.</h1>
        <p style={{ maxWidth: '30rem', color: 'rgb(251 233 208 / .8)', marginBottom: '1rem' }}>
          The page you’re looking for has moved or never existed. Let’s get you back on the highway.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.75rem' }}>
          <Link className="btn btn--signal" href="/"><span>Back to home</span><Icon name="arrow" /></Link>
          <Link className="btn btn--ghost-light" href="/dispatch-fit"><span>Find your dispatch fit</span></Link>
        </div>
      </div>
    </main>
  );
}
