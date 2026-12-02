import type { SVGProps } from 'react';

/** Original stroke icon set on a 24px grid. */
const paths = {
  arrow: <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />,
  'arrow-down': <path d="M12 4v15M6 13l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />,
  'arrow-left': <path d="M20 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />,
  phone: <path d="M5 3.5h3.6l1.6 4.4-2.3 1.5a11 11 0 0 0 6.7 6.7l1.5-2.3 4.4 1.6V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />,
  mail: (<><path d="M3.5 5.5h17v13h-17z" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M3.8 6l8.2 7 8.2-7" fill="none" stroke="currentColor" strokeWidth="1.7" /></>),
  pin: (<><path d="M12 21s-6.5-6.1-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.9 12 21 12 21z" fill="none" stroke="currentColor" strokeWidth="1.7" /><circle cx="12" cy="9.8" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.7" /></>),
  clock: (<><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M12 7v5.3l3.6 2.2" fill="none" stroke="currentColor" strokeWidth="1.7" /></>),
  check: <path d="M4.5 12.5l4.8 4.8L19.5 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />,
  plus: <path d="M12 4.5v15M4.5 12h15" fill="none" stroke="currentColor" strokeWidth="1.8" />,
  hand: <path d="M8 12.5V5.8a1.6 1.6 0 0 1 3.2 0v5.4m0-1.7V4.6a1.6 1.6 0 0 1 3.2 0v5.9m0-.8V6a1.6 1.6 0 0 1 3.2 0v8.2c0 4-2.7 6.8-6.4 6.8-2.5 0-4.1-1.1-5.4-3.1L3.8 13a1.6 1.6 0 0 1 2.6-1.8L8 13.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
  trend: (<><path d="M3 17.5l6-6 4 4 8-8.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M15 7h6v6" fill="none" stroke="currentColor" strokeWidth="1.8" /></>),
  headset: (<><path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M4.5 13.5h3v5h-3zM16.5 13.5h3v5h-3z" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M18 18.5c0 1.6-1.8 2.5-5 2.5" fill="none" stroke="currentColor" strokeWidth="1.7" /></>),
  file: (<><path d="M6 3.5h8l4 4v13H6z" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M13.5 3.5v4.5H18M9 12h6M9 15.5h6" fill="none" stroke="currentColor" strokeWidth="1.7" /></>),
  bolt: <path d="M13.5 2.8L5.5 13.5h6l-1 7.7 8-10.7h-6z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />,
  shield: (<><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M8.5 12l2.5 2.5 4.5-5" fill="none" stroke="currentColor" strokeWidth="1.7" /></>),
  logout: (<><path d="M14 4H5v16h9" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M10 12h10M16 8l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.7" /></>),
  settings: (<><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" fill="none" stroke="currentColor" strokeWidth="1.7" /></>),
  inbox: (<><path d="M3.5 13.5l2.5-8h12l2.5 8v5h-17z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><path d="M3.5 13.5H9l1 2h4l1-2h5.5" fill="none" stroke="currentColor" strokeWidth="1.7" /></>),
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" fill="none" stroke="currentColor" strokeWidth="1.7" />,
  facebook: <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21z" fill="currentColor" />,
  instagram: (<><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.7" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.7" /><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" /></>),
  linkedin: <path d="M4.5 9.5h3.2V20H4.5zM6.1 4a1.85 1.85 0 1 1 0 3.7 1.85 1.85 0 0 1 0-3.7zM10 9.5h3.1v1.5c.5-.9 1.6-1.8 3.3-1.8 3.3 0 3.9 2.1 3.9 4.9V20h-3.2v-5.2c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V20H10z" fill="currentColor" />,
  x: (<><path d="M4 4h4.6l11.4 16h-4.6z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M19.6 4l-6.4 7.2M10.8 12.9L4.4 20" fill="none" stroke="currentColor" strokeWidth="1.6" /></>),
  youtube: (<><rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="none" stroke="currentColor" strokeWidth="1.7" /><path d="M10 9v6l5.2-3z" fill="currentColor" /></>),
  tiktok: <path d="M14 3.5v11.2a3.8 3.8 0 1 1-3.8-3.8M14 3.5c.3 2.6 2.2 4.5 5 4.7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, className = 'icon', ...rest }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...rest}>
      {paths[name]}
    </svg>
  );
}
