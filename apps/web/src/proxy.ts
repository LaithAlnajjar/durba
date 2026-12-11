import { SESSION_COOKIE, verifySessionToken } from '@lt/shared';
import { type NextRequest, NextResponse } from 'next/server';
import { SIGNED_IN_COOKIE } from '@/shared/visitor';

const YEAR = 365 * 24 * 60 * 60;

/**
 * Every page is open. This only tells pages whether someone is signed in, and shows visitors the landing
 * page at home. The API checks the session before returning any personal data.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET is not set (run `pnpm setup:env`)');

  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value, secret);
  const marked = request.cookies.has(SIGNED_IN_COOKIE);
  if (session) {
    const response = NextResponse.next();
    if (!marked) response.cookies.set(SIGNED_IN_COOKIE, '1', { maxAge: YEAR, sameSite: 'lax' });
    return response;
  }
  const response =
    request.nextUrl.pathname === '/'
      ? NextResponse.rewrite(new URL('/welcome', request.url))
      : NextResponse.next();
  if (marked) response.cookies.delete(SIGNED_IN_COOKIE);
  return response;
}

export const config = {
  matcher: ['/((?!api/|_next/static|_next/image|icon.svg$|search-index.json$).*)'],
};
