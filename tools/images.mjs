// Downloads each photo once from the Unsplash CDN (cached in tools/.cache/img),
// then generates responsive AVIF + WebP variants into public/assets/img and
// writes intrinsic dimensions and a placeholder colour to src/data/images.meta.json.
// Usage: node tools/images.mjs [--force]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src/data/images.json'), 'utf8')).images;
const cache = path.join(root, 'tools/.cache/img');
const dest = path.join(root, 'public/assets/img');
const force = process.argv.includes('--force');
fs.mkdirSync(cache, { recursive: true });
fs.mkdirSync(dest, { recursive: true });

const meta = {};
for (const [key, img] of Object.entries(manifest)) {
  const original = path.join(cache, `${key}.jpg`);
  if (!fs.existsSync(original) || force) {
    const url = `https://images.unsplash.com/${img.cdn}?w=2600&q=85&fm=jpg`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Download failed for ${key}: HTTP ${res.status}`);
    fs.writeFileSync(original, Buffer.from(await res.arrayBuffer()));
    console.log('downloaded', key);
  }
  const base = sharp(original);
  const { width, height } = await base.metadata();
  const avg = await sharp(original).resize(1, 1, { fit: "cover" }).removeAlpha().raw().toBuffer();
  const hex = "#" + [...avg].map((v) => v.toString(16).padStart(2, "0")).join("");
  const widths = img.widths.filter((w) => w <= width);
  if (!widths.length) widths.push(width);
  for (const w of widths) {
    const avif = path.join(dest, `${key}-${w}.avif`);
    const webp = path.join(dest, `${key}-${w}.webp`);
    if (force || !fs.existsSync(avif)) await sharp(original).resize(w).avif({ quality: 52, effort: 5 }).toFile(avif);
    if (force || !fs.existsSync(webp)) await sharp(original).resize(w).webp({ quality: 74, effort: 5 }).toFile(webp);
  }
  meta[key] = { width, height, ratio: +(width / height).toFixed(4), color: hex, widths };
  console.log(`${key.padEnd(18)} ${width}x${height} ${hex} -> ${widths.join(', ')}`);
}
fs.writeFileSync(path.join(root, 'src/data/images.meta.json'), JSON.stringify(meta, null, 2));
console.log('Image metadata written to src/data/images.meta.json');
