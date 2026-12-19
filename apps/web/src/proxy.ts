import { SESSION_COOKIE, verifySessionToken } from '@lt/shared';
import { type NextRequest, NextResponse } from 'next/server';
import { ROOM_HOME, roomOf } from '@/shared/places';
import { SIGNED_IN_COOKIE } from '@/shared/visitor';

/** The room you were in last, so signing in and the home page take you back to it. */
const ROOM_COOKIE = 'durba-room';

const YEAR = 365 * 24 * 60 * 60;
const PLACEHOLDER_SECRETS = new Set([
  'change-me-to-at-least-32-random-characters',
  'ci-only-secret-change-in-production-0000',
  'only-for-tests-change-in-production-0000',
]);

function readSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('AUTH_SECRET must be set to at least 32 characters (run `pnpm setup:env`)');
  }
  if (process.env.NODE_ENV === 'production' && PLACEHOLDER_SECRETS.has(secret)) {
    throw new Error('AUTH_SECRET must not use a placeholder value in production');
  }
  return secret;
}

/**
 * Every page is open. This only tells pages whether someone is signed in, shows visitors the landing
 * page at home, and sends people who are signed in from home to the room they used last. The API
 * checks the session before returning any personal data.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const secret = readSecret();
  const isHttps =
    request.nextUrl.protocol === 'https:' ||
    request.headers.get('x-forwarded-proto') === 'https' ||
    process.env.COOKIE_SECURE === 'true';

  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value, secret);
  const marked = request.cookies.has(SIGNED_IN_COOKIE);
  const { pathname } = request.nextUrl;
  if (session) {
    const last = request.cookies.get(ROOM_COOKIE)?.value;
    if (pathname === '/') {
      const home = last === 'health' ? ROOM_HOME.health : ROOM_HOME.prep;
      return NextResponse.redirect(new URL(home, request.url));
    }
    const response = NextResponse.next();
    const room = roomOf(pathname);
    if (room && room !== last) {
      response.cookies.set(ROOM_COOKIE, room, {
        path: '/',
        maxAge: YEAR,
        sameSite: 'lax',
        secure: isHttps,
      });
    }
    if (!marked) {
      response.cookies.set(SIGNED_IN_COOKIE, '1', {
        path: '/',
        maxAge: YEAR,
        sameSite: 'lax',
        secure: isHttps,
      });
    }
    return response;
  }
  const response =
    pathname === '/' ? NextResponse.rewrite(new URL('/welcome', request.url)) : NextResponse.next();
  if (marked) {
    response.cookies.set(SIGNED_IN_COOKIE, '', {
      path: '/',
      maxAge: 0,
      sameSite: 'lax',
      secure: isHttps,
    });
  }
  return response;
}

export const config = {
  matcher: [
    '/((?!api/|_next/|healthz$|robots\\.txt$|favicon\\.ico$|sitemap\\.xml$|.*\\.(?:svg|png|js|json|webmanifest)$).*)',
  ],
};
