import { describe, expect, it } from 'vitest';
import {
  checkLoginAllowed,
  isLoginStateExpired,
  LOGIN_LOCKOUT_MS,
  LOGIN_MAX_FAILURES,
  LOGIN_WINDOW_MS,
  type LoginFailureState,
  recordLoginFailure,
} from './login-guard-rules';

describe('login-guard-rules', () => {
  it('allows logins below the threshold and locks at maxFailures', () => {
    let state: LoginFailureState | undefined;
    const t0 = 1_000_000;

    for (let i = 0; i < LOGIN_MAX_FAILURES - 1; i++) {
      state = recordLoginFailure(state, t0 + i * 1000);
      expect(checkLoginAllowed(state, t0 + i * 1000)).toEqual({ allowed: true });
    }

    const lockAt = t0 + LOGIN_MAX_FAILURES * 1000;
    state = recordLoginFailure(state, lockAt);
    expect(checkLoginAllowed(state, lockAt)).toEqual({
      allowed: false,
      retryAfterSeconds: LOGIN_LOCKOUT_MS / 1000,
    });
    expect(checkLoginAllowed(state, lockAt + LOGIN_LOCKOUT_MS - 1_500)).toEqual({
      allowed: false,
      retryAfterSeconds: 2,
    });
    expect(checkLoginAllowed(state, lockAt + LOGIN_LOCKOUT_MS)).toEqual({ allowed: true });
  });

  it('drops failures older than the rolling window', () => {
    let state: LoginFailureState | undefined;
    const t0 = 1_000_000;
    for (let i = 0; i < LOGIN_MAX_FAILURES - 1; i++) {
      state = recordLoginFailure(state, t0 + i * 1000);
    }
    const afterWindow = t0 + LOGIN_WINDOW_MS + LOGIN_MAX_FAILURES * 1000;
    state = recordLoginFailure(state, afterWindow);
    expect(state.failures).toEqual([afterWindow]);
    expect(checkLoginAllowed(state, afterWindow)).toEqual({ allowed: true });
  });

  it('reports state expired only after both window and lockout elapse', () => {
    const t0 = 1_000_000;
    const locked = recordLoginFailure(undefined, t0, {
      maxFailures: 1,
      windowMs: 10_000,
      lockoutMs: 60_000,
    });
    expect(isLoginStateExpired(locked, t0 + 15_000, 10_000)).toBe(false);
    expect(isLoginStateExpired(locked, t0 + 60_000, 10_000)).toBe(true);
  });
});
