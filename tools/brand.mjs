// Generates the J&T Hauling 2 LLC brand assets from one source of truth.
// Outputs: SVG logos (horizontal, icon, light/dark), favicon set, web manifest
// icons, Open Graph image, and the inline PHP logo partial used by the site.
// Usage: node tools/brand.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public/assets/brand');
const pub = path.join(root, 'public');
fs.mkdirSync(out, { recursive: true });

const C = {
  petrol: '#244855',
  petrolDeep: '#10262E',
  signal: '#E64833',
  rust: '#874F41',
  teal: '#90AEAD',
  cream: '#FBE9D0',
};

// ---- Mark geometry (64 x 64 grid) ------------------------------------------
// The T's crossbar is a raked horizon line; its stem is a road that widens as it
// approaches the viewer and curls into the J's hook. The dashed centre line has
// growing dash lengths to sell the perspective.
const MARK = {
  bar: 'M4 8H60L54 17H4Z',
  road: 'M35 17L38.5 39C39.5 50 32 58.5 22 58.5C12 58.5 4.5 51 4.5 41V37H15.5V40C15.5 45 18.5 47.5 22 47.5C25.5 47.5 27.8 45 27.5 40.5L29 17Z',
  lane: 'M32 19.5L33 40C33.4 48.6 28.5 53 22 53C15.6 53 10 48.6 10 41.5',
  laneDash: '1.4 2.4 2 2.6 2.6 2.8 3.2 3 3.8 3.2 4.4 3.4 5 3.6 5.6 3.8',
};

function markSvgInner({ road, lane, bar }) {
  return `<path d="${MARK.bar}" fill="${bar}"/><path d="${MARK.road}" fill="${road}"/><path d="${MARK.lane}" fill="none" stroke="${lane}" stroke-width="1.5" stroke-dasharray="${MARK.laneDash}"/>`;
}

// ---- Wordmark ---------------------------------------------------------------
const fs_ = (p) => path.join(root, 'node_modules/@fontsource', p);
const display = opentype.loadSync(fs_('big-shoulders-display/files/big-shoulders-display-latin-800-normal.woff'));
const mono = opentype.loadSync(fs_('ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff'));

function textPath(font, text, x, y, size, tracking = 0) {
  // Lay out glyph by glyph so we can apply tracking and colour the ampersand.
  const glyphs = [];
  let cursor = x;
  const scale = size / font.unitsPerEm;
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    const g = font.charToGlyph(chars[i]);
    const p = g.getPath(cursor, y, size);
    glyphs.push({ ch: chars[i], d: p.toPathData(2) });
    let adv = g.advanceWidth * scale;
    if (i < chars.length - 1) adv += font.getKerningValue(g, font.charToGlyph(chars[i + 1])) * scale;
    cursor += adv + tracking;
  }
  return { glyphs, width: cursor - x - tracking };
}

const NAME = 'J&T HAULING 2';
const SUB = 'LLC · TRUCK DISPATCH';
const nameSize = 46;
const name = textPath(display, NAME, 78, 44, nameSize, 0.6);
const sub = textPath(mono, SUB, 80, 62, 10.5, 2.6);
const wordW = Math.ceil(Math.max(name.width, sub.width) + 80);

function horizontalSvg({ road, lane, bar, ink, amp, subInk, title }) {
  const nameD = name.glyphs.filter((g) => g.ch !== '&').map((g) => g.d).join('');
  const ampD = name.glyphs.filter((g) => g.ch === '&').map((g) => g.d).join('');
  const subD = sub.glyphs.map((g) => g.d).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wordW} 66" role="img" aria-labelledby="t"><title id="t">${title}</title>` +
    `<g transform="translate(0 1)">${markSvgInner({ road, lane, bar })}</g>` +
    `<path d="${nameD}" fill="${ink}"/><path d="${ampD}" fill="${amp}"/><path d="${subD}" fill="${subInk}"/></svg>`;
}

function iconSvg({ road, lane, bar, bg, title, pad = 0, radius = 0 }) {
  const size = 64 + pad * 2;
  const bgRect = bg ? `<rect width="${size}" height="${size}" rx="${radius}" fill="${bg}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" role="img" aria-labelledby="t"><title id="t">${title}</title>${bgRect}<g transform="translate(${pad} ${pad})">${markSvgInner({ road, lane, bar })}</g></svg>`;
}

const title = 'J&amp;T Hauling 2 LLC';
const files = {
  // Dark artwork for light backgrounds
  'logo-horizontal-dark.svg': horizontalSvg({ road: C.petrol, lane: C.cream, bar: C.signal, ink: C.petrol, amp: C.signal, subInk: C.rust, title }),
  // Light artwork for dark backgrounds
  'logo-horizontal-light.svg': horizontalSvg({ road: C.cream, lane: C.petrolDeep, bar: C.signal, ink: C.cream, amp: C.signal, subInk: C.teal, title }),
  'icon-dark.svg': iconSvg({ road: C.petrol, lane: C.cream, bar: C.signal, title }),
  'icon-light.svg': iconSvg({ road: C.cream, lane: C.petrolDeep, bar: C.signal, title }),
  'icon-tile.svg': iconSvg({ road: C.cream, lane: C.petrolDeep, bar: C.signal, bg: C.petrolDeep, pad: 14, radius: 18, title }),
};
for (const [f, svg] of Object.entries(files)) fs.writeFileSync(path.join(out, f), svg);

// Favicon: tile version reads best at 16-32px.
const favicon = iconSvg({ road: C.cream, lane: C.petrolDeep, bar: C.signal, bg: C.petrolDeep, pad: 6, radius: 14, title });
fs.writeFileSync(path.join(pub, 'favicon.svg'), favicon);

const tile = Buffer.from(files['icon-tile.svg']);
const fav = Buffer.from(favicon);
await sharp(tile, { density: 600 }).resize(180, 180).png().toFile(path.join(pub, 'apple-touch-icon.png'));
await sharp(tile, { density: 600 }).resize(192, 192).png().toFile(path.join(out, 'icon-192.png'));
await sharp(tile, { density: 600 }).resize(512, 512).png().toFile(path.join(out, 'icon-512.png'));

// favicon.ico: an ICO container wrapping 32px and 16px PNGs.
const png32 = await sharp(fav, { density: 600 }).resize(32, 32).png().toBuffer();
const png16 = await sharp(fav, { density: 600 }).resize(16, 16).png().toBuffer();
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(images.length, 4);
  const dirs = []; let offset = 6 + 16 * images.length;
  for (const { size, buf } of images) {
    const d = Buffer.alloc(16);
    d.writeUInt8(size, 0); d.writeUInt8(size, 1); d.writeUInt8(0, 2); d.writeUInt8(0, 3);
    d.writeUInt16LE(1, 4); d.writeUInt16LE(32, 6); d.writeUInt32LE(buf.length, 8); d.writeUInt32LE(offset, 12);
    dirs.push(d); offset += buf.length;
  }
  return Buffer.concat([header, ...dirs, ...images.map((i) => i.buf)]);
}
fs.writeFileSync(path.join(pub, 'favicon.ico'), ico([{ size: 32, buf: png32 }, { size: 16, buf: png16 }]));

fs.writeFileSync(path.join(pub, 'site.webmanifest'), JSON.stringify({
  name: 'J&T Hauling 2 LLC',
  short_name: 'J&T Hauling',
  icons: [
    { src: '/assets/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/assets/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
  theme_color: C.petrolDeep,
  background_color: C.petrolDeep,
  display: 'standalone',
  start_url: '/',
}, null, 2));

// ---- TypeScript geometry module --------------------------------------------
// The site renders the logo inline (React component) so it can inherit colour
// via CSS and animate. This module is the single source of its geometry.
const nameD = name.glyphs.filter((g) => g.ch !== "&").map((g) => g.d).join("");
const ampD = name.glyphs.filter((g) => g.ch === "&").map((g) => g.d).join("");
const subD = sub.glyphs.map((g) => g.d).join("");
const ts = `/* Generated by tools/brand.mjs. Do not edit by hand. */
export const LOGO_WIDTH = ${wordW};
export const MARK = ${JSON.stringify(MARK, null, 2)} as const;
export const WORD = ${JSON.stringify({ name: nameD, amp: ampD, sub: subD })} as const;
`;
fs.mkdirSync(path.join(root, "src/components/brand"), { recursive: true });
fs.writeFileSync(path.join(root, "src/components/brand/logo-geometry.ts"), ts);

// ---- Open Graph image (1200x630) --------------------------------------------
const ogPhoto = path.join(root, 'tools/.cache/img/hero-dusk.jpg');
if (fs.existsSync(ogPhoto)) {
  const head = textPath(display, 'MOVING YOUR', 72, 360, 112, 1);
  const head2 = textPath(display, 'BUSINESS FORWARD.', 72, 470, 112, 1);
  const tag = textPath(mono, 'TRUCK DISPATCH  ·  OWNER-OPERATORS & FLEETS', 76, 540, 20, 3);
  const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${C.petrolDeep}" stop-opacity=".96"/><stop offset=".62" stop-color="${C.petrolDeep}" stop-opacity=".72"/><stop offset="1" stop-color="${C.petrolDeep}" stop-opacity=".15"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <g transform="translate(72 64) scale(1.25)">${horizontalSvg({ road: C.cream, lane: C.petrolDeep, bar: C.signal, ink: C.cream, amp: C.signal, subInk: C.teal, title }).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/<title[^>]*>.*?<\/title>/, '')}</g>
    <path d="${head.glyphs.map((g) => g.d).join('')}" fill="${C.cream}"/>
    <path d="${head2.glyphs.map((g) => g.d).join('')}" fill="${C.signal}"/>
    <path d="${tag.glyphs.map((g) => g.d).join('')}" fill="${C.teal}"/>
    <rect x="0" y="622" width="1200" height="8" fill="${C.signal}"/>
  </svg>`;
  await sharp(ogPhoto).resize(1200, 630, { fit: 'cover', position: 'right' })
    .composite([{ input: Buffer.from(overlay) }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(out, 'og-image.jpg'));
  console.log('og-image.jpg written');
} else {
  console.warn('OG image skipped: run `node tools/images.mjs` first.');
}
console.log('Brand assets written to', path.relative(root, out));
