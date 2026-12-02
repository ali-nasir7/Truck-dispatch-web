import { NextResponse } from 'next/server';
import { handleLead, type LeadKind } from '@/lib/leads';

export const dynamic = 'force-dynamic';

const MAX_BODY = 64 * 1024;

async function readInput(req: Request): Promise<Record<string, unknown> | null> {
  const length = Number(req.headers.get('content-length') ?? 0);
  if (length > MAX_BODY) return null;
  const type = req.headers.get('content-type') ?? '';
  if (type.includes('application/json')) {
    const raw = await req.text();
    if (raw.length > MAX_BODY) return null;
    const data: unknown = JSON.parse(raw || '{}');
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Record<string, unknown>) : null;
  }
  const form = await req.formData();
  const out: Record<string, unknown> = {};
  for (const key of new Set(form.keys())) {
    const values = form.getAll(key).filter((v): v is string => typeof v === 'string');
    if (key.endsWith('[]')) out[key.slice(0, -2)] = values;
    else out[key] = values[0] ?? '';
  }
  return out;
}

export async function POST(req: Request, ctx: { params: Promise<{ kind: string }> }) {
  const { kind } = await ctx.params;
  if (kind !== 'contact' && kind !== 'fit') {
    return NextResponse.json({ ok: false, message: 'Not found' }, { status: 404 });
  }
  let input: Record<string, unknown> | null;
  try {
    input = await readInput(req);
  } catch {
    input = null;
  }
  if (!input) {
    return NextResponse.json({ ok: false, message: 'Invalid submission.' }, { status: 400 });
  }
  const result = await handleLead(kind as LeadKind, input);
  const { status, ...body } = result;
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}
