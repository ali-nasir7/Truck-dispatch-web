import { NextResponse, type NextRequest } from 'next/server';

/** Canonical host: redirect www.jthauling2llc.com → jthauling2llc.com (301). */
export function middleware(req: NextRequest) {
  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '').toLowerCase();
  if (host.startsWith('www.')) {
    const url = req.nextUrl.clone();
    url.host = host.slice(4);
    url.protocol = 'https:';
    url.port = '';
    return NextResponse.redirect(url, 301);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|assets/|favicon).*)'],
};
