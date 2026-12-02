'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Page-level motion controller (one observer, one rAF-throttled scroll loop):
 * - [data-reveal] / [data-reveal-stagger] scroll reveals
 * - [data-parallax="0.15"] subtle parallax on large media
 * - [data-draw-on-scroll] SVG paths that draw as their section scrolls
 * Respects prefers-reduced-motion; content is visible without JS.
 */
export function Effects() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---- Reveals
    const targets: Element[] = [];
    document.querySelectorAll('[data-reveal]').forEach((el) => targets.push(el));
    document.querySelectorAll('[data-reveal-stagger]').forEach((group) => {
      Array.from(group.children).forEach((child, i) => {
        (child as HTMLElement).style.setProperty('--d', `${Math.min(i, 8) * 0.08}s`);
        targets.push(child);
      });
    });
    let io: IntersectionObserver | null = null;
    if (reduce || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'));
    } else {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              io?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      );
      targets.forEach((el) => io!.observe(el));
    }

    if (reduce) return () => io?.disconnect();

    // ---- Parallax + scroll-drawn paths
    const parallax = Array.from(document.querySelectorAll<HTMLElement>('[data-parallax]'));
    const draws = Array.from(document.querySelectorAll<SVGPathElement>('[data-draw-on-scroll]'));
    if (!parallax.length && !draws.length) return () => io?.disconnect();

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of parallax) {
        const host = el.parentElement;
        if (!host) continue;
        const r = host.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const speed = Number(el.dataset.parallax) || 0.15;
        const progress = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = `translate3d(0, ${(-progress * speed * 100).toFixed(2)}px, 0)`;
      }
      for (const path of draws) {
        const host = path.closest('ol, section') ?? path.parentElement;
        if (!host) continue;
        const r = host.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / (r.height * 0.9)));
        path.style.setProperty('--draw', String(1 - p));
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      io?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  return null;
}
