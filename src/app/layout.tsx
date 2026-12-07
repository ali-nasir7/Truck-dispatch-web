import type { Metadata, Viewport } from 'next';
import { body, display, mono, serif } from './fonts';
import { SITE_URL } from '@/lib/seo/site';
import { withName } from '@/lib/brand';
import { getSettings } from '@/lib/settings';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const { business_name: name } = await getSettings();
  return {
  metadataBase: new URL(SITE_URL),
  title: { default: `${name} | Truck Dispatch for Owner-Operators & Fleets`, template: `%s | ${name}` },
  description: withName('Reliable truck dispatch built around your business. {{name}} helps owner-operators and fleets find freight, negotiate rates and handle the back office.', name),
  applicationName: name,
  icons: {
    icon: [{ url: '/favicon.ico', sizes: '16x16 32x32 48x48' }, { url: '/assets/brand/icon-192.png', type: 'image/png', sizes: '192x192' }],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
  formatDetection: { telephone: false, email: false, address: false },
  };
}

export const viewport: Viewport = {
  themeColor: '#10262E',
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

// Runs before paint: enables JS-gated animation states and the once-per-session intro.
const boot = `(function(d){var h=d.documentElement;h.classList.add('js');try{if(!sessionStorage.getItem('jt-intro')&&location.pathname.indexOf('/admin')!==0){h.classList.add('intro');sessionStorage.setItem('jt-intro','1');setTimeout(function(){h.classList.remove('intro')},2200);}}catch(e){}})(document);`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={`${display.variable} ${body.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
