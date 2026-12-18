import { useEffect } from 'react';

/** Starts at the top, for what opens in place of something you had scrolled. */
export const useTop = () =>
  useEffect(() => {
    // Newer browsers return a promise here, which an effect must not.
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
