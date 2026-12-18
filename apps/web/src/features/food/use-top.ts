import { useEffect } from 'react';

/** Starts at the top, for what opens in place of something you had scrolled. */
export const useTop = () =>
  useEffect(() => {
    // Braces, because browsers now return a promise from it, and an effect may only return clean-up.
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
