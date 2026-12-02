import localFont from 'next/font/local';

/** Self-hosted fonts (Fontsource builds of Google Fonts, OFL-licensed). */
export const display = localFont({
  src: [
    { path: '../fonts/big-shoulders-display-latin-700-normal.woff2', weight: '700' },
    { path: '../fonts/big-shoulders-display-latin-800-normal.woff2', weight: '800' },
    { path: '../fonts/big-shoulders-display-latin-900-normal.woff2', weight: '900' },
  ],
  variable: '--font-display-face',
  display: 'swap',
  fallback: ['Arial Narrow', 'sans-serif'],
  adjustFontFallback: 'Arial',
});

export const body = localFont({
  src: [
    { path: '../fonts/manrope-latin-400-normal.woff2', weight: '400' },
    { path: '../fonts/manrope-latin-500-normal.woff2', weight: '500' },
    { path: '../fonts/manrope-latin-600-normal.woff2', weight: '600' },
    { path: '../fonts/manrope-latin-700-normal.woff2', weight: '700' },
    { path: '../fonts/manrope-latin-800-normal.woff2', weight: '800' },
  ],
  variable: '--font-body-face',
  display: 'swap',
});

export const serif = localFont({
  src: [
    { path: '../fonts/instrument-serif-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/instrument-serif-latin-400-italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-serif-face',
  display: 'swap',
  preload: false,
});

export const mono = localFont({
  src: [
    { path: '../fonts/ibm-plex-mono-latin-400-normal.woff2', weight: '400' },
    { path: '../fonts/ibm-plex-mono-latin-500-normal.woff2', weight: '500' },
  ],
  variable: '--font-mono-face',
  display: 'swap',
  preload: false,
});
