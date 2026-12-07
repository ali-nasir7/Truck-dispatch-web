'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Logo } from '@/components/brand/Logo';
import { Icon } from '@/components/ui/Icon';
import { telHref } from '@/lib/format';

const NAV = [
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'About' },
  { href: '/dispatch-fit', label: 'Dispatch Fit' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
}

export function SiteHeader({
  phone,
  email,
  name,
  logoUrl,
  showName,
  tone = 'dark',
}: {
  phone: string;
  email: string;
  name: string;
  logoUrl: string;
  showName: boolean;
  tone?: 'dark' | 'light';
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const headerTone = pathname === '/privacy-policy' ? 'light' : tone;

  // Scroll state: solid background after the hero, hide on scroll down.
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 24);
        setHidden(y > 480 && y > last + 4);
        if (y < last - 4) setHidden(false);
        last = y;
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the menu on navigation.
  useEffect(() => setOpen(false), [pathname]);

  // Menu: scroll lock, Escape to close, focus trap.
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const first = menuRef.current?.querySelector<HTMLElement>('a, button');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === 'Tab' && menuRef.current) {
        const items = [toggleRef.current, ...menuRef.current.querySelectorAll<HTMLElement>('a, button')].filter(Boolean) as HTMLElement[];
        const i = items.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          items[items.length - 1]?.focus();
        } else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault();
          items[0]?.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className="site-header" data-tone={headerTone} data-scrolled={scrolled || open} data-hidden={hidden && !open} data-open={open}>
      <div className="site-header__bar container-x">
        <Link className="site-header__brand" href="/" aria-label={`${name} home`}>
          <Logo name={name} logoUrl={logoUrl} showName={showName} />
        </Link>
        <nav className="site-nav" aria-label="Primary">
          <ul className="site-nav__list">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link className="site-nav__link" href={n.href} aria-current={isActive(pathname, n.href) ? 'page' : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="site-header__actions">
          {phone && (
            <a className="site-header__phone" href={telHref(phone)}>
              <Icon name="phone" />
              <span>{phone}</span>
            </a>
          )}
          <Link className="btn btn--signal btn--sm site-header__cta" href="/dispatch-fit">
            <span>Get dispatched</span>
            <Icon name="arrow" />
          </Link>
          <button ref={toggleRef} className="menu-toggle" type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
            <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
            <span className="menu-toggle__lines" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
            exit={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <nav aria-label="Mobile">
              <ol className="mobile-menu__list">
                {[{ href: '/', label: 'Home' }, ...NAV].map((n, i) => (
                  <motion.li
                    key={n.href}
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link href={n.href} aria-current={isActive(pathname, n.href) ? 'page' : undefined}>
                      <span className="mono">{String(i).padStart(2, '0')}</span>
                      {n.label}
                    </Link>
                  </motion.li>
                ))}
              </ol>
            </nav>
            <div className="mobile-menu__foot">
              <Link className="btn btn--signal btn--block" href="/dispatch-fit">
                <span>Find your dispatch fit</span>
                <Icon name="arrow" />
              </Link>
              {phone && (
                <a className="btn btn--ghost-light btn--block" href={telHref(phone)}>
                  <Icon name="phone" />
                  <span>Call {phone}</span>
                </a>
              )}
              {email && (
                <a className="mobile-menu__mail" href={`mailto:${email}`}>
                  {email}
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
