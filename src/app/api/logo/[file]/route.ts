import fs from 'node:fs/promises';
import path from 'node:path';
import { LOCAL_UPLOADS, storageMode } from '@/lib/store';

const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml' };

/** Serves logos saved in local-development mode (production uses Vercel Blob URLs). */
export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  const match = /^logo-\d+\.(png|jpg|webp|svg)$/.exec(file);
  if (storageMode() !== 'local' || !match) return new Response('Not found', { status: 404 });
  try {
    const bytes = await fs.readFile(path.join(LOCAL_UPLOADS, file));
    return new Response(new Uint8Array(bytes), {
      headers: {
        'Content-Type': TYPES[match[1]!]!,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
