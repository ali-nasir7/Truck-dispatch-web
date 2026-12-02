import { Mark } from '@/components/brand/Logo';
import { Effects } from '@/components/site/Effects';
import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { getSettings, socialLinks } from '@/lib/settings';
import { SITE_URL } from '@/lib/seo/site';

// Pages are statically rendered and refreshed every 60s; saving in /admin
// also revalidates immediately (see src/app/admin/actions.ts).
export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();

  // Structured data: only owner-entered, verified details are included.
  const org: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'J&T Hauling 2 LLC',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/assets/brand/icon-512.png`,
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
          <Mark />
          <div className="preloader__road"><span /></div>
          <p className="preloader__label">J&amp;T Hauling 2 LLC</p>
        </div>
      </div>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader phone={s.business_phone} email={s.business_email} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <SiteFooter settings={s} />
      <Effects />
    </>
  );
}
