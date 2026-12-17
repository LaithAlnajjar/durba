import { SESSION_COOKIE, signSessionToken } from '@lt/shared';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { getApp, newEmail, PASSWORD, signedIn, useApi, Visitor } from '../../../test/api';
import type { Database } from '../../platform/db/client';
import { DB } from '../../platform/db/db.module';
import { sessions, users } from './auth.schema';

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
  expect(open.sort()).toEqual(['GET /status', 'POST /auth/login', 'POST /auth/register']);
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

  it('refuses a short password', async () => {
    const body = { email: newEmail(), password: 'too short' };
    expect((await new Visitor().send('POST', '/auth/register', body)).status).toBe(400);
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
