import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { Icon, type IconName } from '@/components/ui/Icon';
import { equipment, equipmentKeys } from '@/content/site';
import { telHref } from '@/lib/format';
import { hoursLines, socialLinks, type Settings } from '@/lib/settings';

export function SiteFooter({ settings: s }: { settings: Settings }) {
  const hours = hoursLines(s);
  const socials = socialLinks(s);
  const hasContact = Boolean(s.business_phone || s.business_email || s.business_address);
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container-x">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Link href="/" aria-label={`${s.business_name} home`}>
              <Logo name={s.business_name} logoUrl={s.logo_url} showName={s.show_name_with_logo === '1'} />
            </Link>
            <p className="site-footer__blurb">
              {s.footer_note ||
                'Truck dispatch for owner-operators and fleet owners. We find the freight, negotiate the rate and handle the back office. You keep the final say on every load.'}
            </p>
            {socials.length > 0 && (
              <ul className="socials" aria-label="Social media">
                {socials.map((so) => (
                  <li key={so.key}>
                    <a href={so.url} target="_blank" rel="noopener me" aria-label={`${so.label} (opens in a new tab)`}>
                      <Icon name={so.icon as IconName} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <nav className="site-footer__col" aria-label="Services">
            <h2 className="label">Services</h2>
            <ul>
              {equipmentKeys.map((k) => (
                <li key={k}>
                  <Link href={`/services/${k}`}>{equipment[k].name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="site-footer__col" aria-label="Company">
            <h2 className="label">Company</h2>
            <ul>
              <li><Link href="/about">About us</Link></li>
              <li><Link href="/services">All services</Link></li>
              <li><Link href="/dispatch-fit">Dispatch Fit</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/privacy-policy">Privacy policy</Link></li>
            </ul>
          </nav>

          <div className="site-footer__col site-footer__contact">
            <h2 className="label">Contact</h2>
            <ul>
              {s.business_phone && (
                <li><a href={telHref(s.business_phone)}><Icon name="phone" /><span>{s.business_phone}</span></a></li>
              )}
              {s.business_email && (
                <li><a href={`mailto:${s.business_email}`}><Icon name="mail" /><span>{s.business_email}</span></a></li>
              )}
              {s.business_address && (
                <li><Icon name="pin" /><address style={{ whiteSpace: 'pre-line' }}>{s.business_address}</address></li>
              )}
              {hours.length > 0 && (
                <li><Icon name="clock" /><span style={{ whiteSpace: 'pre-line' }}>{hours.join('\n')}</span></li>
              )}
              {!hasContact && (
                <li><Link href="/contact"><Icon name="mail" /><span>Send us a message</span></Link></li>
              )}
            </ul>
          </div>
        </div>

        <div className="site-footer__wordmark" aria-hidden="true">{s.business_name}</div>

        <div className="site-footer__bottom">
          <p>© {year} {s.business_name}. All rights reserved.</p>
          {(s.mc_number || s.usdot_number) && (
            <p className="mono">
              {[s.mc_number && `MC-${s.mc_number}`, s.usdot_number && `USDOT ${s.usdot_number}`].filter(Boolean).join(' · ')}
            </p>
          )}
          <p><Link href="/privacy-policy">Privacy policy</Link></p>
        </div>
      </div>
    </footer>
  );
}
