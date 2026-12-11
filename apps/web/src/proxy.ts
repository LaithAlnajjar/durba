import { SESSION_COOKIE, verifySessionToken } from '@lt/shared';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * Every page needs a signed session, except signing in, registering, and home, where visitors see the
 * landing page. Only the signature and expiry are checked here, so guides still open when the API is
 * down; the API checks revocation before returning any personal data.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET is not set (run `pnpm setup:env`)');

  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value, secret);
  const { pathname, search } = request.nextUrl;
  if (session) return NextResponse.next();
  if (pathname === '/') return NextResponse.rewrite(new URL('/welcome', request.url));

  const login = new URL('/login', request.url);
  login.searchParams.set('next', pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ['/((?!api/|login$|register$|welcome$|_next/static|_next/image|icon.svg$).*)'],
};
