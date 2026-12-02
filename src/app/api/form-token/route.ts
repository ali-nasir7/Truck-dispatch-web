import { NextResponse } from 'next/server';
import { issueFormToken } from '@/lib/security';

export const dynamic = 'force-dynamic';

/** Issues a fresh signed token for a public form (contact | fit). */
export async function GET(req: Request) {
  const form = new URL(req.url).searchParams.get('form');
  if (form !== 'contact' && form !== 'fit') {
    return NextResponse.json({ error: 'Unknown form' }, { status: 400 });
  }
  return NextResponse.json({ token: issueFormToken(form) }, { headers: { 'Cache-Control': 'no-store' } });
}
