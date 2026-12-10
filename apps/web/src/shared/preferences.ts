'use client';

import { useSyncExternalStore } from 'react';

export type CodeLanguage = 'python' | 'typescript' | 'both' | 'java';
export type Theme = 'dark' | 'light';

interface Preferences {
  code: CodeLanguage;
  theme: Theme;
}

const DEFAULTS: Preferences = { code: 'python', theme: 'dark' };
const listeners = new Set<() => void>();

/**
 * Preferences live as data attributes on <html>, set before first paint by `preferencesScript`,
 * so static pages never flash the wrong theme or language.
 */
export function usePreference<K extends keyof Preferences>(
  key: K,
): [Preferences[K], (value: Preferences[K]) => void] {
  const value = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => (document.documentElement.dataset[key] as Preferences[K] | undefined) ?? DEFAULTS[key],
    () => DEFAULTS[key],
  );
  const set = (next: Preferences[K]) => {
    document.documentElement.dataset[key] = next;
    localStorage.setItem(`lt:${key}`, next);
    for (const listener of listeners) listener();
  };
  return [value, set];
}
