import { Injectable } from '@nestjs/common';
import { ThrottlerGuard, type ThrottlerRequest, type ThrottlerStorage } from '@nestjs/throttler';
import type { Response } from 'express';

/**
 * Counts requests in memory, like the throttler's own storage, but can take one back. Each key keeps
 * the times its hits run out; a key at its limit is turned away until the oldest one does.
 */
export class ThrottleCounts implements ThrottlerStorage {
  private readonly hits = new Map<string, number[]>();

  constructor() {
    setInterval(() => this.forgetIdle(), 60_000).unref();
  }

  async increment(key: string, ttl: number, limit: number) {
    const now = Date.now();
    const hits = (this.hits.get(key) ?? []).filter((expires) => expires > now);
    this.hits.set(key, hits);
    const isBlocked = hits.length >= limit;
    if (!isBlocked) hits.push(now + ttl);
    const secondsUntil = (time: number) => Math.ceil((time - now) / 1000);
    return {
      totalHits: hits.length + (isBlocked ? 1 : 0),
      timeToExpire: secondsUntil(hits.at(-1) ?? now),
      isBlocked,
      timeToBlockExpire: isBlocked ? secondsUntil(hits[0] ?? now) : 0,
    };
  }

  /** Takes back the latest hit on a key. */
  refund(key: string): void {
    this.hits.get(key)?.pop();
  }

  private forgetIdle(): void {
    const now = Date.now();
    for (const [key, hits] of this.hits) {
      if (hits.every((expires) => expires <= now)) this.hits.delete(key);
    }
  }
}

/**
 * The throttler counts a request before it runs. One the server failed (5xx) is taken back once
 * answered, so a broken database can't turn sign-up into "Too many attempts". Answers that are the
 * visitor's doing, like a wrong password or a taken email, still count: they are what limits are for.
 */
@Injectable()
export class ThrottleGuard extends ThrottlerGuard {
  protected override async handleRequest(request: ThrottlerRequest): Promise<boolean> {
    const allowed = await super.handleRequest(request);
    const { context, throttler, getTracker, generateKey } = request;
    const { req, res } = this.getRequestResponse(context);
    const key = generateKey(context, await getTracker(req, context), throttler.name ?? 'default');
    (res as Response).once('finish', () => {
      if (res.statusCode >= 500) (this.storageService as ThrottleCounts).refund(key);
    });
    return allowed;
  }
}
