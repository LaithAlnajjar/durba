'use client';

import type { HealthLog, MeResponse } from '@lt/shared';
import { useEffect, useSyncExternalStore } from 'react';
import { isVisitor, markVisitor } from '../visitor';
import { addChange, applyChange, type Change, requestOf } from './change-rules';
import { type Kept, readKept, writeKept } from './kept';
import type { Session } from './session-rules';

interface Health extends Kept {
  /** `offline` means there is nothing on this phone yet and the API can't be reached. */
  state: 'loading' | 'ready' | 'visitor' | 'offline';
  /** Why changes don't reach the account: no connection, the session ended, or the API refused one. */
  problem: 'offline' | 'signed-out' | 'refused' | undefined;
  /** True when the phone has no room to keep anything. */
  full: boolean;
}

const NOTHING: Kept = {
  log: { exercises: [], plan: { perWeek: null, workouts: [] }, workouts: [], weighIns: [] },
  waiting: [],
  session: null,
};
const LOADING: Health = { ...NOTHING, state: 'loading', problem: undefined, full: false };

let health = LOADING;
let user: string | undefined;
/** True once the server has said whose log this is. */
let knowUser = false;
/** True when the log should be loaded again. */
let stale = true;
let syncing = false;
let again = false;
let started = false;
const listeners = new Set<() => void>();

/**
 * Everything logged, with what you changed since. It is kept on the phone and works without a
 * connection. What you change is kept first and sent after.
 */
export function useHealth(): Health {
  useEffect(start, []);
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => health,
    () => LOADING,
  );
}

function start(): void {
  if (started) return;
  started = true;
  showKept();
  // Signing out clears what is kept. So if there is something, the session only ended.
  if (health.state === 'loading' && isVisitor()) {
    update({ state: 'visitor' });
    return;
  }

  void sync();
  window.addEventListener('online', () => void sync());
  window.addEventListener('storage', ({ key }) => {
    if (key?.startsWith('lt:health')) showKept();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    stale = true;
    void sync();
  });
  // A weak signal doesn't always say when it's back.
  setInterval(() => health.waiting.length > 0 && void sync(), 30_000);
}

function showKept(): void {
  const found = readKept();
  if (!found) return;
  user = found.user;
  update({ ...found.kept, state: 'ready' });
}

export function change(...changes: Change[]): void {
  keep({
    log: changes.reduce(applyChange, health.log),
    waiting: changes.reduce(addChange, health.waiting),
  });
  void sync();
}

/** Keeps a workout in progress, or null when there is none. */
export const keepSession = (session: Session | null): void => keep({ session });

/** Saves a finished workout, and lets go of the one in progress. */
export function finish(finished: Change & { kind: 'workout' }): void {
  keep({ session: null });
  change(finished);
}

function keep(next: Partial<Kept>): void {
  update(next);
  const { log, waiting, session } = health;
  if (user) update({ full: !writeKept(user, { log, waiting, session }) });
}

/** Sends what is waiting, then loads the log if it's stale. Only one at a time. */
async function sync(): Promise<void> {
  if (syncing) {
    again = true;
    return;
  }
  syncing = true;
  do {
    again = false;
    try {
      await findUser();
      const refused = await sendWaiting();
      if (stale) await load();
      update({ problem: refused ? 'refused' : undefined });
    } catch (error) {
      if (error instanceof SignedOut) signedOut();
      else update({ problem: 'offline', ...(health.state === 'loading' && { state: 'offline' }) });
    }
  } while (again);
  syncing = false;
}

/** Someone else may have signed in on this phone. What they kept is not yours, so it's put aside. */
async function findUser(): Promise<void> {
  if (knowUser) return;
  const me = await request<MeResponse>('GET', '/auth/me');
  knowUser = true;
  if (me.id === user) return;
  const found = readKept(me.id);
  user = me.id;
  update({ ...(found?.kept ?? NOTHING), state: found ? 'ready' : 'loading' });
}

async function sendWaiting(): Promise<boolean> {
  let refused = false;
  for (const waiting of health.waiting) {
    const { method, path, body } = requestOf(waiting);
    try {
      await request(method, path, body);
    } catch (error) {
      if (!(error instanceof Refused)) throw error;
      refused = true;
      continue;
    }
    // If you changed it again meanwhile, the newer one is still waiting.
    keep({ waiting: health.waiting.filter((c) => c !== waiting) });
  }
  return refused;
}

async function load(): Promise<void> {
  const log = await request<HealthLog>('GET', '/health/log');
  stale = false;
  keep({ log: health.waiting.reduce(applyChange, log) });
  update({ state: 'ready' });
}

function signedOut(): void {
  knowUser = false;
  if (health.state === 'ready') update({ problem: 'signed-out' });
  else {
    markVisitor();
    update({ state: 'visitor' });
  }
}

function update(next: Partial<Health>): void {
  health = { ...health, ...next };
  for (const listener of listeners) listener();
}

/** How many things would be lost by signing out now. */
export const unsent = (): number => {
  const kept = readKept()?.kept;
  return kept ? kept.waiting.length + (kept.session ? 1 : 0) : 0;
};

class SignedOut extends Error {}
/** The API understood and said no, so sending it again won't help. */
class Refused extends Error {}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    // Without this, a connection that is there but dead would hold everything up.
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 401) throw new SignedOut();
  if (response.status === 400) throw new Refused(`${method} ${path}`);
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status}`);
  return (response.status === 204 ? undefined : await response.json()) as T;
}
