import { useSyncExternalStore } from 'react';

const QUERY = '(width >= 56rem)';

/** Whether the screen is wide enough for Health's columns, for drawings that change shape there. */
export function useWide(): boolean {
  return useSyncExternalStore(
    (listener) => {
      const media = window.matchMedia(QUERY);
      media.addEventListener('change', listener);
      return () => media.removeEventListener('change', listener);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
