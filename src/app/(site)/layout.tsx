import { LOGO_SRC } from '@/components/brand/Logo';
import { Effects } from '@/components/site/Effects';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { getSettings, socialLinks } from '@/lib/settings';
import { SITE_URL } from '@/lib/seo/site';

// Pages are statically rendered. Saving in /admin purges them immediately
// (see src/app/admin/actions.ts); the hourly refresh is only a safety net.
export const revalidate = 3600;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();

  // Structured data: only owner-entered, verified details are included.
  const org: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: s.business_name,
    url: `${SITE_URL}/`,
    logo: s.logo_url || `${SITE_URL}${LOGO_SRC}`,
    description: 'Truck dispatch services for owner-operators and fleets.',
  };
  if (s.business_email) org.email = s.business_email;
  if (s.business_phone) org.telephone = s.business_phone;
  if (s.business_address) org.address = { '@type': 'PostalAddress', streetAddress: s.business_address.replace(/\n/g, ', '), addressCountry: 'US' };
  const sameAs = socialLinks(s).map((l) => l.url);
  if (sameAs.length) org.sameAs = sameAs;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, '\\u003c') }} />
      <div className="preloader" aria-hidden="true">
        <div className="preloader__inner">
          {/* eslint-disable-next-line @next/next/no-img-element -- static brand logo */}
          <img className="preloader__logo" src={LOGO_SRC} alt="" />
          <div className="preloader__road"><span /></div>
          <p className="preloader__label">{s.business_name}</p>
        </div>
      </div>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader phone={s.business_phone} email={s.business_email} name={s.business_name} logoUrl={s.logo_url} showName={s.show_name_with_logo === '1'} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter settings={s} />
      <Effects />
    </>
  );
}
