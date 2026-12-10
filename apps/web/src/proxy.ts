import { SESSION_COOKIE, verifySessionToken } from '@lt/shared';
import { type NextRequest, NextResponse } from 'next/server';

/**
 * Every page needs a signed session. Only the signature and expiry are checked here, so guides
 * still open when the API is down; the API checks revocation before returning any personal data.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET is not set (run `pnpm setup:env`)');

  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value, secret);
  if (session) return NextResponse.next();

  const login = new URL('/login', request.url);
  const { pathname, search } = request.nextUrl;
  if (pathname !== '/') login.searchParams.set('next', pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ['/((?!api/|login$|_next/static|_next/image|icon.svg$).*)'],
};
