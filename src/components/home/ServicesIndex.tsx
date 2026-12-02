'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import type { EquipmentKey } from '@/content/site';
import { pad2 } from '@/lib/format';

type Item = { key: EquipmentKey; name: string; spec: string; summary: string; image: string };

/**
 * Editorial service list. On hover-capable desktops a photo preview follows
 * the cursor (one rAF loop, only while hovering). Touch layouts are unaffected.
 */
export function ServicesIndex({ items, thumbs, previews }: { items: Item[]; thumbs: Record<string, React.ReactNode>; previews: React.ReactNode }) {
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });

  useEffect(() => {
    const el = preview.current;
    if (!el) return;
    el.querySelectorAll<HTMLElement>('[data-preview-key]').forEach((n) => {
      n.dataset.on = String(n.dataset.previewKey === active);
    });
    el.dataset.active = String(active !== null);
  }, [active]);

  useEffect(() => () => cancelAnimationFrame(pos.current.raf), []);

  const onMove = (e: React.MouseEvent) => {
    const p = pos.current;
    p.tx = e.clientX + 28;
    p.ty = e.clientY - 120;
    if (!p.raf) {
      const loop = () => {
        p.x += (p.tx - p.x) * 0.18;
        p.y += (p.ty - p.y) * 0.18;
        if (preview.current) preview.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${((p.tx - p.x) * 0.02).toFixed(2)}deg)`;
        p.raf = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.5 ? requestAnimationFrame(loop) : 0;
      };
      p.raf = requestAnimationFrame(loop);
    }
  };

  return (
    <>
      <ol className="svc-list" onMouseLeave={() => setActive(null)} onMouseMove={onMove}>
        {items.map((it, i) => (
          <li className="svc-row" key={it.key} data-reveal="">
            <Link className="svc-row__link" href={`/services/${it.key}`} onMouseEnter={() => setActive(it.image)} onFocus={() => setActive(null)}>
              <span className="svc-row__num mono">{pad2(i + 1)}</span>
              <span className="svc-row__name">{it.name}</span>
              <span className="svc-row__spec mono">{it.spec}</span>
              <span className="svc-row__summary">{it.summary}</span>
              <span className="svc-row__thumb" aria-hidden="true">{thumbs[it.key]}</span>
              <span className="svc-row__go" aria-hidden="true"><Icon name="arrow" /></span>
            </Link>
          </li>
        ))}
      </ol>
      <div className="svc-preview" ref={preview} aria-hidden="true">
        {previews}
      </div>
    </>
  );
}
