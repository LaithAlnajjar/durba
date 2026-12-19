import { useSyncExternalStore } from 'react';

/**
 * What the Train page shows, kept in the address (`?show=exercise&id=…`), so the phone's back gesture
 * works and a reload stays put. The page itself never changes, so it all works offline.
 */
export interface View {
  show?: 'exercises' | 'exercise' | 'workouts' | 'workout' | 'plan' | 'run';
  id?: string;
  /** A workout of the plan to start, as Today's Start does, or `empty`. */
  start?: string;
}

const listeners = new Set<() => void>();
/** How many views were opened here, so Back can return to the one before instead of leaving. */
let depth = 0;

function subscribe(listener: () => void) {
  const popped = () => {
    depth = Math.max(0, depth - 1);
    listener();
  };
  listeners.add(listener);
  window.addEventListener('popstate', popped);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', popped);
  };
}

export function useView(): View {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  );
  const params = new URLSearchParams(search);
  return {
    show: (params.get('show') as View['show']) ?? undefined,
    id: params.get('id') ?? undefined,
    start: params.get('start') ?? undefined,
  };
}

const addressOf = ({ show, id }: View) =>
  `${window.location.pathname}${show ? `?${new URLSearchParams(id ? { show, id } : { show })}` : ''}`;

/** Opens a view, as a step that Back returns from. */
export function go(view: View) {
  depth += 1;
  window.history.pushState(null, '', addressOf(view));
  for (const listener of listeners) listener();
}

/** Back to the view before, or to `parent` when this one was opened from outside. */
export function back(parent: View = {}) {
  if (depth > 0) return window.history.back();
  window.history.replaceState(null, '', addressOf(parent));
  for (const listener of listeners) listener();
}

/** Back to the start of the page, as when a workout starts. */
export function home() {
  if (window.location.search === '') return;
  window.history.replaceState(null, '', window.location.pathname);
  for (const listener of listeners) listener();
}
