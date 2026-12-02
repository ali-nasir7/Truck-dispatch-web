// Builds deploy/jthauling2llc-site.zip for Hostinger's "Upload your files"
// option. Includes source only: Hostinger installs dependencies and runs
// `npm run build` itself. Secrets (.env*) are never included.
// Usage: node tools/package.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const include = ['src', 'public', 'tools', 'package.json', 'package-lock.json', 'next.config.ts', 'tsconfig.json', 'postcss.config.mjs', 'eslint.config.mjs', '.env.example', '.gitignore', 'README.md'];
const outDir = path.join(root, 'deploy');
fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, 'jthauling2llc-site.zip');
if (fs.existsSync(out)) fs.rmSync(out);
for (const f of include) if (!fs.existsSync(path.join(root, f))) throw new Error(`Missing ${f}`);
// Windows 10+ and macOS ship bsdtar (zip-capable); elsewhere fall back to zip(1).
const rel = path.relative(root, out);
const bsdtar = process.platform === 'win32' ? path.join(process.env.SystemRoot ?? 'C:\Windows', 'System32', 'tar.exe') : process.platform === 'darwin' ? 'tar' : null;
if (bsdtar) {
  execFileSync(bsdtar, ['-a', '-c', '-f', rel, '--exclude', 'tools/.cache', '--exclude', '.env.local', ...include], { cwd: root, stdio: 'inherit' });
} else {
  execFileSync('zip', ['-r', '-q', rel, ...include, '-x', 'tools/.cache/*', '.env.local'], { cwd: root, stdio: 'inherit' });
}
const listing = bsdtar ? execFileSync(bsdtar, ['-t', '-f', rel], { cwd: root, encoding: 'utf8' }) : execFileSync('unzip', ['-Z1', rel], { cwd: root, encoding: 'utf8' });
if (/(^|\/)\.env(\.local)?$/m.test(listing)) throw new Error('Refusing to ship an .env file');
console.log(`Created ${path.relative(root, out)} (${(fs.statSync(out).size / 1024 / 1024).toFixed(1)} MB, ${listing.trim().split('\n').length} entries)`);
