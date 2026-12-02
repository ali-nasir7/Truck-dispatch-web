import Link from 'next/link';
import { pageMeta } from '@/lib/seo/site';
import { getSettings } from '@/lib/settings';

export const metadata = pageMeta({
  title: 'Privacy Policy | J&T Hauling 2 LLC',
  description: 'How J&T Hauling 2 LLC collects, uses and protects information submitted through this website.',
  path: '/privacy-policy',
});

const EFFECTIVE = 'December 2, 2026';

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <section className="section section--paper" style={{ paddingTop: 'calc(var(--header-h) + clamp(3rem, 7vw, 6rem))' }}>
      <div className="container-x">
        <p className="label label--rust">Legal</p>
        <h1 className="display display--xl" style={{ color: 'var(--color-petrol)', margin: '1rem 0 .75rem' }}>Privacy policy</h1>
        <p className="mono" style={{ fontSize: '.8rem', color: 'var(--color-rust)' }}>Effective {EFFECTIVE}</p>

        <div className="prose" style={{ marginTop: '2.5rem' }}>
          <p>
            This policy explains how J&amp;T Hauling 2 LLC (“we”, “us”) handles information collected through jthauling2llc.com. We keep collection to what we need to respond to carriers who contact us.
          </p>

          <h2>Information you give us</h2>
          <p>When you use our contact form or Dispatch Fit, we collect the details you enter, which may include:</p>
          <ul>
            <li>Your name, company name, email address and phone number</li>
            <li>Your MC or USDOT number, if you provide it</li>
            <li>Equipment type, fleet size, authority status, home base, preferred regions and lanes, home-time and dispatch preferences</li>
            <li>Your preferred contact method and any message or notes you write</li>
          </ul>

          <h2>How we use it</h2>
          <ul>
            <li>To respond to your inquiry and discuss dispatch services with you</li>
            <li>To plan freight options that match the preferences you share</li>
            <li>To protect the website against spam and abuse</li>
          </ul>
          <p>We do not sell or rent your personal information, and we do not use it for third-party advertising.</p>

          <h2>How it is stored and shared</h2>
          <p>
            Submissions are stored in our website database and sent to our business email inbox so our team can respond. They are processed by our hosting and email service providers only to operate those services. We may disclose information if required by law.
          </p>

          <h2>Technical information</h2>
          <p>
            To prevent spam, we keep a one-way, non-reversible hash of the IP address used to submit a form, along with the time of submission. Our hosting provider may keep standard server logs, such as IP address, browser type and pages requested, for security and reliability.
          </p>

          <h2>Cookies and local storage</h2>
          <p>
            We do not use advertising or analytics cookies. Public pages set no cookies. Dispatch Fit saves your in-progress answers (not your contact details) in your browser’s local storage so you don’t lose them if you refresh; it is cleared when you submit. A short-lived session flag remembers whether you’ve seen the intro animation. The administration area uses a strictly necessary sign-in cookie for authorized staff only.
          </p>

          <h2>How long we keep it</h2>
          <p>
            We keep inquiry information for as long as needed to respond to you and to maintain any business relationship that follows, then delete it. Spam-prevention records are deleted automatically within a day.
          </p>

          <h2>Your choices</h2>
          <p>
            You can ask us to access, correct or delete the information you submitted by contacting us{s.business_email ? <> at <a href={`mailto:${s.business_email}`}>{s.business_email}</a></> : <> through our <Link href="/contact">contact page</Link></>}. Depending on where you live, you may have additional rights under state privacy laws.
          </p>

          <h2>Security</h2>
          <p>
            The site is served over HTTPS, form submissions are validated and rate limited, and administrative access is restricted to authorized staff. No method of transmission or storage is completely secure, but we work to protect your information.
          </p>

          <h2>Children</h2>
          <p>This website is intended for businesses and is not directed to children under 13. We do not knowingly collect information from children.</p>

          <h2>Changes</h2>
          <p>We may update this policy from time to time. The effective date above shows when it last changed.</p>

          <h2>Contact</h2>
          <p>
            Questions about this policy? {s.business_email ? <>Email <a href={`mailto:${s.business_email}`}>{s.business_email}</a>{s.business_phone ? <> or call {s.business_phone}</> : null}.</> : <>Reach us through our <Link href="/contact">contact page</Link>.</>}
          </p>
        </div>
      </div>
    </section>
  );
}
