import {
  type AccountSetup,
  SESSION_TTL_SECONDS,
  SETUP_NEW,
  signSessionToken,
  verifySessionToken,
} from '@lt/shared';
import { Inject, Injectable, type OnModuleInit } from '@nestjs/common';
import { and, eq, gt, isNull, lt } from 'drizzle-orm';
import { ENV, type Env } from '../../platform/config/env';
import type { Database } from '../../platform/db/client';
import { DB } from '../../platform/db/db.module';
import { sessions, users } from './auth.schema';
import type { AuthUser } from './auth.types';
import { hashPassword, verifyPassword, warmDummyHash } from './passwords';

type User = typeof users.$inferSelect;

export interface IssuedSession {
  token: string;
  expiresAt: Date;
  user: AuthUser;
}

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @Inject(DB) private readonly db: Database,
    @Inject(ENV) private readonly env: Env,
  ) {}

  onModuleInit(): void {
    // Pre-warm the dummy Argon2id hash so the first unknown-email check matches normal latency.
    void warmDummyHash().catch(() => {});
  }

  /** Creates an account and signs it in, or returns null when the email already has one. */
  async register(
    email: string,
    password: string,
    userAgent?: string,
  ): Promise<IssuedSession | null> {
    const passwordHash = await hashPassword(password);
    // The unique email decides, so two requests at once can't both succeed.
    const [user] = await this.db
      .insert(users)
      .values({ email, passwordHash, setup: SETUP_NEW })
      .onConflictDoNothing({ target: users.email })
      .returning();
    return user ? this.startSession(user, userAgent) : null;
  }

  /** Returns a new session for valid credentials, or null. */
  async login(email: string, password: string, userAgent?: string): Promise<IssuedSession | null> {
    const [user] = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    const valid = await verifyPassword(user?.passwordHash ?? null, password);
    return user && valid ? this.startSession(user, userAgent) : null;
  }

  private async startSession(user: User, userAgent?: string): Promise<IssuedSession> {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000);
    // Opportunistically clean up expired sessions for this user using sessions_user_id_idx.
    await this.db
      .delete(sessions)
      .where(and(eq(sessions.userId, user.id), lt(sessions.expiresAt, now)));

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

  /** Saves which rooms are set up and the language for code. */
  async saveSetup(userId: string, setup: AccountSetup): Promise<AuthUser> {
    const [user] = await this.db
      .update(users)
      .set({ setup })
      .where(eq(users.id, userId))
      .returning();
    // The session was just checked, so the account is there.
    if (!user) throw new Error('The signed-in account is gone');
    return toAuthUser(user);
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

  async revokeUserSessions(userId: string): Promise<void> {
    await this.db
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)));
  }

  async pruneExpiredSessions(now: Date = new Date()): Promise<void> {
    await this.db.delete(sessions).where(lt(sessions.expiresAt, now));
  }
}

function toAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    setup: user.setup,
  };
}
