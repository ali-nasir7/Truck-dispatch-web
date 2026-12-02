import Link from 'next/link';
import { ContactForm } from '@/components/forms/ContactForm';
import { PageHero } from '@/components/site/Sections';
import { Icon } from '@/components/ui/Icon';
import { telHref } from '@/lib/format';
import { pageMeta } from '@/lib/seo/site';
import { getSettings, hoursLines } from '@/lib/settings';

export const metadata = pageMeta({
  title: 'Contact Us | J&T Hauling 2 LLC',
  description: 'Contact J&T Hauling 2 LLC about truck dispatch for your owner-operator business or fleet.',
  path: '/contact',
  image: 'driver-cab',
});

export default async function ContactPage() {
  const s = await getSettings();
  const hours = hoursLines(s);
  return (
    <>
      <PageHero
        image="driver-cab"
        label="Contact"
        title={<>Let’s get your <em className="serif">truck rolling.</em></>}
        lede="Questions about dispatch, documents or your lanes? Send us a message and a member of our team will get back to you."
        crumbs={[{ href: '/', label: 'Home' }, { label: 'Contact' }]}
      />
      <section className="section section--paper">
        <div className="container-x contact-grid">
          <div className="contact-card">
            <p className="label label--rust">Reach the dispatch desk</p>
            <h2 className="display display--lg" style={{ color: 'var(--color-petrol)' }}>Talk to <em className="serif">a dispatcher.</em></h2>
            {(s.business_phone || s.business_email || s.business_address || hours.length > 0) ? (
              <ul className="contact-lines">
                {s.business_phone && (
                  <li><span className="ic"><Icon name="phone" /></span><div><small>Phone</small><a href={telHref(s.business_phone)}>{s.business_phone}</a></div></li>
                )}
                {s.business_email && (
                  <li><span className="ic"><Icon name="mail" /></span><div><small>Email</small><a href={`mailto:${s.business_email}`}>{s.business_email}</a></div></li>
                )}
                {s.business_address && (
                  <li><span className="ic"><Icon name="pin" /></span><div><small>Office</small><address style={{ whiteSpace: 'pre-line' }}>{s.business_address}</address></div></li>
                )}
                {hours.length > 0 && (
                  <li><span className="ic"><Icon name="clock" /></span><div><small>Hours</small><span style={{ whiteSpace: 'pre-line' }}>{hours.join('\n')}</span></div></li>
                )}
              </ul>
            ) : (
              <p>Use the form to reach our dispatch team. We’ll reply by email or phone.</p>
            )}
            <div className="docs" style={{ position: 'static' }}>
              <p className="label label--teal">Faster route</p>
              <h3 className="docs__title" style={{ fontSize: '1.8rem' }}>Know what you want?</h3>
              <p style={{ color: 'rgb(251 233 208 / .78)' }}>Send your equipment, home base and lanes in one go with Dispatch Fit.</p>
              <Link className="btn btn--signal btn--block" href="/dispatch-fit"><span>Find your dispatch fit</span><Icon name="arrow" /></Link>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
