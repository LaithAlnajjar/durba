import { SESSION_COOKIE, SETUP_BEFORE, SETUP_NEW, signSessionToken } from '@lt/shared';
import { Logger } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { describe, expect, it, vi } from 'vitest';
import { getApp, getUrl, newEmail, PASSWORD, signedIn, useApi, Visitor } from '../../../test/api';
import { createApp } from '../../app';
import type { Database } from '../../platform/db/client';
import { DB } from '../../platform/db/db.module';
import { sessions, users } from './auth.schema';
import { AuthService } from './auth.service';

useApi();

const me = async (visitor: Visitor) => (await visitor.send('GET', '/auth/me')).status;

interface Layer {
  route?: { path: string; methods: Record<string, boolean> };
}

it('keeps every route closed to strangers, apart from these', async () => {
  const stack = getApp().getHttpAdapter().getInstance().router.stack as unknown as Layer[];
  const routes = stack.flatMap(({ route }) =>
    route ? Object.keys(route.methods).map((m) => [m.toUpperCase(), route.path] as const) : [],
  );
  const open: string[] = [];
  for (const [method, path] of routes) {
    const { status } = await new Visitor().send(method, path.replaceAll(/:\w+/g, 'x'));
    if (status !== 401) open.push(`${method} ${path}`);
  }
  expect(routes.length).toBeGreaterThan(open.length);
  expect(open.sort()).toEqual([
    'GET /status',
    'GET /status/live',
    'GET /status/ready',
    'POST /auth/login',
    'POST /auth/register',
  ]);
});

describe('setting up', () => {
  it('starts a new account with nothing picked and setting up to do', async () => {
    const visitor = await signedIn();
    expect(await visitor.json('GET', '/auth/me')).toMatchObject({ setup: SETUP_NEW });
  });

  it('keeps the modules picked, and the account says so from then on', async () => {
    const visitor = await signedIn();
    const setup = { modules: ['health'], done: true };
    expect(await visitor.json('PUT', '/auth/me/setup', setup)).toMatchObject({ setup });
    expect(await visitor.json('GET', '/auth/me')).toMatchObject({ setup });
  });

  it('treats an account from before setting up existed as using everything', async () => {
    const visitor = await signedIn();
    const { id } = await visitor.json<{ id: string }>('GET', '/auth/me');
    const db = getApp().get<Database>(DB);
    await db.update(users).set({ setup: null }).where(eq(users.id, id));
    expect(await visitor.json('GET', '/auth/me')).toMatchObject({ setup: SETUP_BEFORE });
  });

  it('refuses modules that do not exist, or one twice', async () => {
    const visitor = await signedIn();
    for (const modules of [['habits'], ['prep', 'prep']]) {
      const sent = await visitor.send('PUT', '/auth/me/setup', { modules, done: true });
      expect(sent.status).toBe(400);
    }
  });
});

describe('registering', () => {
  it('creates the account and signs it in', async () => {
    const visitor = new Visitor();
    const email = newEmail();
    await visitor.json('POST', '/auth/register', { email, password: PASSWORD });
    expect(await visitor.json('GET', '/auth/me')).toMatchObject({ email, displayName: null });
  });

  it('never hands an existing account to someone who registers its email', async () => {
    const email = newEmail();
    await new Visitor().json('POST', '/auth/register', { email, password: PASSWORD });
    const stranger = new Visitor();
    const again = { email: email.toUpperCase(), password: 'another long password' };
    expect((await stranger.send('POST', '/auth/register', again)).status).toBe(409);
    expect(await me(stranger)).toBe(401);
    expect((await stranger.send('POST', '/auth/login', again)).status).toBe(401);
  });

  it('refuses a short or whitespace-only password', async () => {
    expect(
      (
        await new Visitor().send('POST', '/auth/register', {
          email: newEmail(),
          password: 'too short',
        })
      ).status,
    ).toBe(400);
    expect(
      (
        await new Visitor().send('POST', '/auth/register', {
          email: newEmail(),
          password: '            ',
        })
      ).status,
    ).toBe(400);
  });

  it('returns 403 when ALLOW_REGISTRATION is false', async () => {
    const prev = process.env.ALLOW_REGISTRATION;
    process.env.ALLOW_REGISTRATION = 'false';
    const closedApp = await createApp();
    try {
      await closedApp.listen(0, '127.0.0.1');
      const closedUrl = await closedApp.getUrl();
      const response = await fetch(`${closedUrl}/auth/register`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: newEmail(), password: PASSWORD }),
      });
      expect(response.status).toBe(403);
      expect(await response.json()).toMatchObject({ message: 'Registration is closed' });
    } finally {
      await closedApp.close();
      if (prev === undefined) delete process.env.ALLOW_REGISTRATION;
      else process.env.ALLOW_REGISTRATION = prev;
    }
  });
});

describe('signing in', () => {
  it('needs the right password, and says the same for an unknown email', async () => {
    const email = newEmail();
    await new Visitor().json('POST', '/auth/register', { email, password: PASSWORD });

    const visitor = new Visitor();
    const wrong = await visitor.send('POST', '/auth/login', { email, password: 'wrong' });
    const unknown = await visitor.send('POST', '/auth/login', {
      email: newEmail(),
      password: PASSWORD,
    });
    expect([wrong.status, unknown.status]).toEqual([401, 401]);
    expect(await wrong.json()).toEqual(await unknown.json());
    expect(await me(visitor)).toBe(401);

    await visitor.json('POST', '/auth/login', { email, password: PASSWORD });
    expect(await me(visitor)).toBe(200);
  });

  it('stops guessing after five tries a minute', async () => {
    const visitor = new Visitor();
    const guess = async () =>
      (await visitor.send('POST', '/auth/login', { email: 'a@example.com', password: 'x' })).status;
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push(await guess());
    expect(statuses).toEqual([401, 401, 401, 401, 401, 429]);
  });

  it('does not count tries the server failed, only the ones it turned down', async () => {
    const auth = getApp().get(AuthService);
    const broken = () => Promise.reject(new Error('the database is down'));
    const visitor = new Visitor();
    const login = async (password: string) =>
      (await visitor.send('POST', '/auth/login', { email: 'b@example.com', password })).status;
    const register = async () =>
      (await visitor.send('POST', '/auth/register', { email: newEmail(), password: PASSWORD }))
        .status;

    const failing = [vi.spyOn(auth, 'login'), vi.spyOn(auth, 'register')];
    for (const spy of failing) spy.mockImplementation(broken);
    const quiet = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const statuses = [];
    for (let i = 0; i < 8; i++) statuses.push(await login('x'), await register());
    for (const spy of [...failing, quiet]) spy.mockRestore();
    expect(statuses).toEqual(Array(16).fill(500));

    expect(await register()).toBe(201);
    const guesses = [];
    for (let i = 0; i < 6; i++) guesses.push(await login('x'));
    expect(guesses).toEqual([401, 401, 401, 401, 401, 429]);
  });

  it('locks an account after 10 failed logins even across different IPs', async () => {
    const email = newEmail();
    await new Visitor().json('POST', '/auth/register', { email, password: PASSWORD });

    for (let i = 0; i < 10; i++) {
      const res = await new Visitor().send('POST', '/auth/login', { email, password: 'wrong' });
      expect(res.status).toBe(401);
    }

    const locked = await new Visitor().send('POST', '/auth/login', { email, password: PASSWORD });
    expect(locked.status).toBe(429);
    expect(Number(locked.headers.get('retry-after'))).toBeGreaterThan(0);
  });
});

describe('a session', () => {
  it('ends when you sign out, even for a copy of the cookie', async () => {
    const visitor = await signedIn();
    const copy = new Visitor();
    copy.cookie = visitor.cookie;
    expect(await me(copy)).toBe(200);
    expect((await visitor.send('POST', '/auth/logout')).status).toBe(204);
    expect(await me(copy)).toBe(401);
  });

  it('ends at the time saved with it, whatever the cookie says', async () => {
    const visitor = await signedIn();
    const { id } = await visitor.json<{ id: string }>('GET', '/auth/me');
    const db = getApp().get<Database>(DB);
    await db
      .update(sessions)
      .set({ expiresAt: new Date(0) })
      .where(eq(sessions.userId, id));
    expect(await me(visitor)).toBe(401);
  });

  it('can’t be forged, or used for another account', async () => {
    const visitor = await signedIn();
    const other = await signedIn();
    const own = await visitor.json<{ id: string }>('GET', '/auth/me');
    const theirs = await other.json<{ id: string }>('GET', '/auth/me');
    const db = getApp().get<Database>(DB);
    const [session] = await db.select().from(sessions).where(eq(sessions.userId, own.id));
    const exp = Math.floor(Date.now() / 1000) + 60;
    const use = async (sub: string, secret: string) => {
      const token = await signSessionToken({ sid: session?.id ?? '', sub, exp }, secret);
      visitor.cookie = `${SESSION_COOKIE}=${token}`;
      return me(visitor);
    };
    const secret = process.env.AUTH_SECRET ?? '';
    expect(await use(own.id, secret)).toBe(200);
    expect(await use(own.id, 'x'.repeat(40))).toBe(401);
    expect(await use(theirs.id, secret)).toBe(401);
  });

  it('ends with the account', async () => {
    const visitor = await signedIn();
    const { id } = await visitor.json<{ id: string }>('GET', '/auth/me');
    await getApp().get<Database>(DB).delete(users).where(eq(users.id, id));
    expect(await me(visitor)).toBe(401);
  });
});

describe('HTTP hardening', () => {
  it('blocks cross-origin and cross-site mutating requests, while allowing same-origin', async () => {
    const visitor = await signedIn();
    const crossOrigin = await visitor.send('POST', '/auth/logout', undefined, {
      origin: 'https://evil.example',
    });
    expect(crossOrigin.status).toBe(403);

    const crossSite = await visitor.send('POST', '/auth/logout', undefined, {
      'sec-fetch-site': 'cross-site',
    });
    expect(crossSite.status).toBe(403);

    const sameOrigin = await visitor.send('POST', '/auth/logout', undefined, {
      origin: new URL(getUrl()).origin,
      'sec-fetch-site': 'same-origin',
    });
    expect(sameOrigin.status).toBe(204);
  });

  it('sets security headers and hides X-Powered-By', async () => {
    const visitor = await signedIn();
    const res = await visitor.send('GET', '/auth/me');
    expect(res.status).toBe(200);
    expect(res.headers.get('x-powered-by')).toBeNull();
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-frame-options')).toBe('DENY');
    expect(res.headers.get('referrer-policy')).toBe('no-referrer');
    expect(res.headers.get('cross-origin-resource-policy')).toBe('same-origin');
    expect(res.headers.get('cache-control')).toBe('no-store');
  });

  it('rejects JSON bodies larger than 64kb with 413', async () => {
    const visitor = await signedIn();
    const oversized = JSON.stringify({ notes: 'a'.repeat(70_000) });
    const res = await visitor.send('PATCH', '/prep/problems/two-sum', oversized);
    expect(res.status).toBe(413);
  });

  it('serves /status/live and /status/ready without throttling', async () => {
    const visitor = new Visitor();
    const live = await visitor.send('GET', '/status/live');
    expect(live.status).toBe(200);
    expect(await live.json()).toEqual({ status: 'ok' });

    const ready = await visitor.send('GET', '/status/ready');
    expect(ready.status).toBe(200);
    expect(await ready.json()).toEqual({ status: 'ok' });
  });
});
