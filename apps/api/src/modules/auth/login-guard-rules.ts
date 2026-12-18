export const LOGIN_MAX_FAILURES = 10;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

export interface LoginFailureState {
  /** Timestamps (ms) of recent failed login attempts within the rolling window. */
  failures: readonly number[];
  /** Timestamp (ms) until which login is locked, or null when not locked. */
  lockedUntil: number | null;
}

export interface LoginGuardPolicy {
  maxFailures?: number;
  windowMs?: number;
  lockoutMs?: number;
}

export type LoginGuardDecision = { allowed: true } | { allowed: false; retryAfterSeconds: number };

/** Decides whether an account may attempt to sign in right now. */
export function checkLoginAllowed(
  state: LoginFailureState | undefined,
  now: number,
): LoginGuardDecision {
  if (!state?.lockedUntil || state.lockedUntil <= now) {
    return { allowed: true };
  }
  return {
    allowed: false,
    retryAfterSeconds: Math.max(1, Math.ceil((state.lockedUntil - now) / 1000)),
  };
}

/** Records a failed login attempt and returns the updated state, locking after maxFailures. */
export function recordLoginFailure(
  state: LoginFailureState | undefined,
  now: number,
  policy: LoginGuardPolicy = {},
): LoginFailureState {
  const maxFailures = policy.maxFailures ?? LOGIN_MAX_FAILURES;
  const windowMs = policy.windowMs ?? LOGIN_WINDOW_MS;
  const lockoutMs = policy.lockoutMs ?? LOGIN_LOCKOUT_MS;

  const cutoff = now - windowMs;
  const recent = (state?.failures ?? []).filter((timestamp) => timestamp > cutoff);
  recent.push(now);

  if (recent.length >= maxFailures) {
    return { failures: recent, lockedUntil: now + lockoutMs };
  }
  const existingLock = state?.lockedUntil && state.lockedUntil > now ? state.lockedUntil : null;
  return { failures: recent, lockedUntil: existingLock };
}

/** True when all recorded failures have aged out and any lockout has expired. */
export function isLoginStateExpired(
  state: LoginFailureState,
  now: number,
  windowMs: number = LOGIN_WINDOW_MS,
): boolean {
  if (state.lockedUntil && state.lockedUntil > now) return false;
  const cutoff = now - windowMs;
  return !state.failures.some((timestamp) => timestamp > cutoff);
}
