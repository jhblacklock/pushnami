import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const existingId = req.cookies.get('visitor_id')?.value;
  // crypto.randomUUID() is available in the Edge Runtime (Web Crypto API)
  const visitorId = existingId ?? crypto.randomUUID();

  // Forward the visitor ID as a request header so Server Components can read
  // the same ID that will be written to the response cookie — on first visit
  // the cookie isn't in the request yet, but we need the page to know the ID.
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-visitor-id', visitorId);

  const res = NextResponse.next({ request: { headers: requestHeaders } });

  if (!existingId) {
    res.cookies.set('visitor_id', visitorId, {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 365, // 1 year
      sameSite: 'lax',
      path: '/',
    });
  }

  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon\\.ico).*)'],
};
