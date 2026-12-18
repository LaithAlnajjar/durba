import { Injectable } from '@nestjs/common';
import {
  checkLoginAllowed,
  isLoginStateExpired,
  type LoginFailureState,
  type LoginGuardDecision,
  recordLoginFailure,
} from './login-guard-rules';

const MAX_TRACKED_ACCOUNTS = 10_000;

/**
 * In-memory per-account brute-force protection.
 * Bounded in size so credential-stuffing across random emails can't exhaust memory.
 */
@Injectable()
export class LoginGuard {
  private readonly states = new Map<string, LoginFailureState>();

  check(email: string, now: number = Date.now()): LoginGuardDecision {
    const key = normalizeEmail(email);
    const state = this.states.get(key);
    if (!state) return { allowed: true };
    if (isLoginStateExpired(state, now)) {
      this.states.delete(key);
      return { allowed: true };
    }
    return checkLoginAllowed(state, now);
  }

  recordFailure(email: string, now: number = Date.now()): void {
    const key = normalizeEmail(email);
    const next = recordLoginFailure(this.states.get(key), now);
    this.states.delete(key);
    if (this.states.size >= MAX_TRACKED_ACCOUNTS) {
      this.evict(now);
    }
    this.states.set(key, next);
  }

  recordSuccess(email: string): void {
    this.states.delete(normalizeEmail(email));
  }

  private evict(now: number): void {
    for (const [key, state] of this.states) {
      if (isLoginStateExpired(state, now)) this.states.delete(key);
    }
    if (this.states.size >= MAX_TRACKED_ACCOUNTS) {
      const oldestKey = this.states.keys().next().value;
      if (oldestKey !== undefined) this.states.delete(oldestKey);
    }
  }
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}
