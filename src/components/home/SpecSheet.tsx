'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Rig } from '@/components/ui/Rig';
import { equipment, equipmentKeys, type EquipmentKey } from '@/content/site';

/** Accessible tabs (WAI-ARIA pattern) showing each equipment class's spec sheet. */
export function SpecSheet() {
  const [active, setActive] = useState<EquipmentKey>(equipmentKeys[0]!);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const last = equipmentKeys.length - 1;
    const map: Record<string, number> = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last };
    const next = map[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(equipmentKeys[next]!);
    tabs.current[next]?.focus();
  };

  return (
    <div className="spec-sheet" data-reveal="">
      <div className="spec-sheet__tabs" role="tablist" aria-label="Equipment types">
        {equipmentKeys.map((k, i) => (
          <button
            key={k}
            ref={(el) => { tabs.current[i] = el; }}
            className="spec-tab"
            type="button"
            role="tab"
            id={`tab-${k}`}
            aria-controls={`panel-${k}`}
            aria-selected={active === k}
            tabIndex={active === k ? 0 : -1}
            onClick={() => setActive(k)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {equipment[k].name}
          </button>
        ))}
      </div>
      {equipmentKeys.map((k) => {
        const eq = equipment[k];
        return (
          <div key={k} className="spec-panel" role="tabpanel" id={`panel-${k}`} aria-labelledby={`tab-${k}`} hidden={active !== k} tabIndex={0}>
            <div className="spec-panel__visual">
              <p className="spec-panel__class mono">{eq.spec}</p>
              <div className="spec-panel__rig"><Rig type={k} animated /></div>
              <p className="spec-panel__summary">{eq.summary}</p>
            </div>
            <div className="spec-panel__data">
              <h3 className="spec-panel__title">{eq.title}</h3>
              <dl className="spec-list">
                {eq.specs.map(([label, value]) => (
                  <div className="spec-list__row" key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="spec-panel__ctas">
                <Link className="btn btn--signal" href={`/dispatch-fit?equipment=${k}`}>
                  <span>Put this rig to work</span>
                  <Icon name="arrow" />
                </Link>
                <Link className="link-arrow" href={`/services/${k}`}>
                  <span>{eq.name} details</span>
                  <Icon name="arrow" />
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
