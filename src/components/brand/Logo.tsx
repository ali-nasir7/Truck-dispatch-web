import { LOGO_WIDTH, MARK, WORD } from './logo-geometry';

/** Primary horizontal logo, inline so it inherits colour from CSS. */
export function Logo({ className = 'logo', title = 'J&T Hauling 2 LLC' }: { className?: string; title?: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${LOGO_WIDTH} 66`} role="img" aria-label={title} focusable="false">
      <g transform="translate(0 1)">
        <path className="logo__bar" d={MARK.bar} />
        <path className="logo__road" d={MARK.road} />
        <path className="logo__lane" d={MARK.lane} strokeDasharray={MARK.laneDash} />
      </g>
      <path className="logo__name" d={WORD.name} />
      <path className="logo__amp" d={WORD.amp} />
      <path className="logo__sub" d={WORD.sub} />
    </svg>
  );
}

/** Compact brand mark (decorative). */
export function Mark({ className = 'mark' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path className="logo__bar" d={MARK.bar} />
      <path className="logo__road" d={MARK.road} />
      <path className="logo__lane" d={MARK.lane} strokeDasharray={MARK.laneDash} />
    </svg>
  );
}
