import { useSyncExternalStore } from 'react';

/**
 * What the Food page shows, kept in the address (`?add=1&meal=lunch`), so the phone's back gesture
 * works, a reload stays put, and other pages can link here. The page itself never changes, so it all
 * works offline.
 */
export interface Address {
  /** The day, or null for today. */
  date: string | null;
  /** Add food is open. */
  add: boolean;
  meal: string | null;
  /** A step of Add food, or copying from another day. */
  step: 'barcode' | 'hand' | 'copy' | null;
  /** A barcode to add by hand. */
  barcode: string | null;
}

const STEPS = ['barcode', 'hand', 'copy'] as const;

const listeners = new Set<() => void>();
/** How many steps were opened here, so Back can return to the one before instead of leaving. */
let depth = 0;
/** Where `leave` ends up, if going back lands on a step. */
let leaving: Wanted | undefined;
let listening = false;

function popped() {
  depth = Math.max(0, depth - 1);
  const params = new URLSearchParams(window.location.search);
  if (leaving && (params.has('add') || params.has('step'))) {
    window.history.replaceState(null, '', addressOf(leaving));
  }
  leaving = undefined;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  if (!listening) window.addEventListener('popstate', popped);
  listening = true;
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAddress(): Address {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  );
  const params = new URLSearchParams(search);
  const date = params.get('date');
  const step = params.get('step');
  return {
    date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
    add: params.has('add'),
    meal: params.get('meal'),
    step: STEPS.find((s) => s === step) ?? null,
    barcode: params.get('barcode'),
  };
}

type Wanted = Partial<Record<keyof Address, string | null | boolean>>;

function addressOf(wanted: Wanted): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(wanted)) {
    if (value === true) params.set(key, '1');
    else if (typeof value === 'string') params.set(key, value);
  }
  const search = params.toString();
  return `${window.location.pathname}${search ? `?${search}` : ''}`;
}

/** Opens a step, as one that Back returns from. */
export function go(wanted: Wanted) {
  depth += 1;
  window.history.pushState(null, '', addressOf(wanted));
  for (const listener of listeners) listener();
}

/** Shows something else in place of this step, as when the day changes. */
export function replace(wanted: Wanted) {
  window.history.replaceState(null, '', addressOf(wanted));
  for (const listener of listeners) listener();
}

/** Out of every step, back to the day: as many steps back as were opened, and then to `parent`. */
export function leave(parent: Wanted) {
  if (depth === 0) return replace(parent);
  const steps = depth;
  depth = 0;
  leaving = parent;
  window.history.go(-steps);
}

/** Back to the step before, or to `parent` when this one was opened from outside. */
export function back(parent: Wanted = {}) {
  if (depth > 0) return window.history.back();
  replace(parent);
}
