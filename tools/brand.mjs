// Generates the J&T Hauling 2 LLC brand assets from the official logo
// (tools/brand/logo-source.png): site logo, favicon set, app icons and the
// Open Graph image. Usage: node tools/brand.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'tools/brand/logo-source.png');
const out = path.join(root, 'public/assets/brand');
const pub = path.join(root, 'public');
fs.mkdirSync(out, { recursive: true });
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

// Full logo, transparent padding trimmed.
const trimmed = await sharp(src).trim().png().toBuffer();
await sharp(trimmed).resize({ width: 720 }).png({ compressionLevel: 9 }).toFile(path.join(out, 'logo.png'));
await sharp(trimmed).resize({ width: 720 }).webp({ quality: 90 }).toFile(path.join(out, 'logo.webp'));
const { width: lw, height: lh } = await sharp(path.join(out, 'logo.png')).metadata();
fs.writeFileSync(path.join(out, 'logo.json'), JSON.stringify({ width: lw, height: lh }) + '\n');

// Icon: the "JT" emblem with its swoosh, on white.
const { width: tw } = await sharp(trimmed).metadata();
const k = tw / 720; // crop box measured on the 720px-wide logo
const box = { left: 30, top: 60, width: 300, height: 160 };
const emblem = await sharp(trimmed)
  .extract({ left: Math.round(box.left * k), top: Math.round(box.top * k), width: Math.round(box.width * k), height: Math.round(box.height * k) })
  .trim().png().toBuffer();
async function icon(size, pad = 0.1) {
  const inner = Math.round(size * (1 - pad * 2));
  const art = await sharp(emblem).resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: WHITE } }).composite([{ input: art, gravity: 'center' }]).png().toBuffer();
}
fs.writeFileSync(path.join(out, 'icon-192.png'), await icon(192));
fs.writeFileSync(path.join(out, 'icon-512.png'), await icon(512));
fs.writeFileSync(path.join(pub, 'apple-touch-icon.png'), await icon(180));

// favicon.ico with embedded 16/32/48 PNGs.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => icon(s, 0.04)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e); header.writeUInt8(s, e + 1); header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(pngs[i].length, e + 8); header.writeUInt32LE(offset, e + 12);
  offset += pngs[i].length;
});
fs.writeFileSync(path.join(pub, 'favicon.ico'), Buffer.concat([header, ...pngs]));

// Open Graph image 1200x630.
const ogArt = await sharp(trimmed).resize(1000, 520, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: WHITE } })
  .composite([{ input: ogArt, gravity: 'center' }]).flatten({ background: WHITE }).jpeg({ quality: 88, mozjpeg: true })
  .toFile(path.join(out, 'og-image.jpg'));

console.log(`Brand assets written (logo ${lw}x${lh}).`);
