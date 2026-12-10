import { SESSION_TTL_SECONDS, signSessionToken, verifySessionToken } from '@lt/shared';
import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { ENV, type Env } from '../../platform/config/env';
import type { Database } from '../../platform/db/client';
import { DB } from '../../platform/db/db.module';
import { sessions, users } from './auth.schema';
import type { AuthUser } from './auth.types';
import { verifyPassword } from './passwords';

export interface IssuedSession {
  token: string;
  expiresAt: Date;
  user: AuthUser;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(DB) private readonly db: Database,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** Returns a new session for valid credentials, or null. */
  async login(email: string, password: string, userAgent?: string): Promise<IssuedSession | null> {
    const [user] = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    const valid = await verifyPassword(user?.passwordHash ?? null, password);
    if (!user || !valid) return null;

    const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
    const [session] = await this.db
      .insert(sessions)
      .values({ userId: user.id, expiresAt, userAgent: userAgent?.slice(0, 512) })
      .returning({ id: sessions.id });
    if (!session) throw new Error('Failed to create session');

    const token = await signSessionToken(
      { sid: session.id, sub: user.id, exp: Math.floor(expiresAt.getTime() / 1000) },
      this.env.AUTH_SECRET,
    );
    return { token, expiresAt, user: toAuthUser(user) };
  }

  /** Resolves a token to its live session and user; null when invalid, expired or revoked. */
  async resolve(token: string | undefined): Promise<{ sessionId: string; user: AuthUser } | null> {
    const payload = await verifySessionToken(token, this.env.AUTH_SECRET);
    if (!payload) return null;
    const [row] = await this.db
      .select({ user: users })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(
        and(
          eq(sessions.id, payload.sid),
          eq(sessions.userId, payload.sub),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, new Date()),
        ),
      )
      .limit(1);
    return row ? { sessionId: payload.sid, user: toAuthUser(row.user) } : null;
  }

  async logout(sessionId: string): Promise<void> {
    await this.db.update(sessions).set({ revokedAt: new Date() }).where(eq(sessions.id, sessionId));
  }
}

function toAuthUser(user: typeof users.$inferSelect): AuthUser {
  return { id: user.id, email: user.email, displayName: user.displayName };
}
