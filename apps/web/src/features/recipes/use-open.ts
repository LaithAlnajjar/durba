import { useSyncExternalStore } from 'react';

/**
 * The recipe open in the editor, kept in the address (`?recipe=<id>`, or `?recipe=new`), so the phone's
 * back gesture closes the editor instead of leaving, and a reload stays put. It all works offline.
 */
const listeners = new Set<() => void>();
/** How many recipes were opened from the list here, so closing goes back to it. */
let depth = 0;

function changed() {
  for (const listener of listeners) listener();
}

function popped() {
  depth = Math.max(0, depth - 1);
  changed();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('popstate', popped);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('popstate', popped);
  };
}

export function useOpen(): string | null {
  const search = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => '',
  );
  return new URLSearchParams(search).get('recipe');
}

export function open(id: string) {
  depth++;
  window.history.pushState(null, '', `?recipe=${id}`);
  window.scrollTo(0, 0);
  changed();
}

/** After a new recipe is saved, the address names it, without a step back to "new". */
export function saved(id: string) {
  window.history.replaceState(null, '', `?recipe=${id}`);
  changed();
}

export function close() {
  if (depth > 0) {
    window.history.back();
    return;
  }
  window.history.replaceState(null, '', window.location.pathname);
  changed();
}
