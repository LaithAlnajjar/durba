import { EMPTY_LOG, type HealthLog } from '@lt/shared';
import type { Change } from './change-rules';
import type { Session } from './session-rules';

/** What is on this phone, so a workout can be started, logged and finished without a connection. */
export interface Kept {
  log: HealthLog;
  /** Changes that still have to be sent. */
  waiting: Change[];
  /** The workout in progress. */
  session: Session | null;
}

/** Whose log was used last. Each account has its own. */
const USER = 'lt:health-user';
const keyOf = (user: string) => `lt:health:${user}`;

export function readKept(
  user = localStorage.getItem(USER),
): { user: string; kept: Kept } | undefined {
  const saved = user && localStorage.getItem(keyOf(user));
  if (!saved) return undefined;
  const kept = JSON.parse(saved) as Kept;
  // A copy kept before food and goals existed has none of them.
  return { user, kept: { ...kept, log: { ...EMPTY_LOG, ...kept.log } } };
}

/** False when the phone has no room, or doesn't allow it. */
export function writeKept(user: string, kept: Kept): boolean {
  try {
    localStorage.setItem(keyOf(user), JSON.stringify(kept));
    localStorage.setItem(USER, user);
    return true;
  } catch {
    return false;
  }
}

export function clearKept(): void {
  const user = localStorage.getItem(USER);
  if (user) localStorage.removeItem(keyOf(user));
  localStorage.removeItem(USER);
}
