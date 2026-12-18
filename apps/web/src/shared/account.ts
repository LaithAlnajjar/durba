'use client';

import type { MeResponse } from '@lt/shared';
import { useEffect, useSyncExternalStore } from 'react';
import { isVisitor } from './visitor';

type Account =
  | { state: 'loading' | 'visitor' | 'offline'; me: null }
  | { state: 'ready'; me: MeResponse };

const LOADING: Account = { state: 'loading', me: null };
let account: Account = LOADING;
let started = false;
const listeners = new Set<() => void>();

function set(next: Account): void {
  account = next;
  for (const listener of listeners) listener();
}

async function load(): Promise<void> {
  if (isVisitor()) return set({ state: 'visitor', me: null });
  try {
    const response = await fetch('/api/auth/me');
    if (response.status === 401) return set({ state: 'visitor', me: null });
    if (!response.ok) return set({ state: 'offline', me: null });
    set({ state: 'ready', me: (await response.json()) as MeResponse });
  } catch {
    set({ state: 'offline', me: null });
  }
}

/** Who is signed in, asked once per visit. */
export function useAccount(): Account {
  useEffect(() => {
    if (started) return;
    started = true;
    void load();
  }, []);
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => account,
    () => LOADING,
  );
}

/** After the account changes on the server, so every page shows the new answer. */
export function setMe(me: MeResponse): void {
  set({ state: 'ready', me });
}
