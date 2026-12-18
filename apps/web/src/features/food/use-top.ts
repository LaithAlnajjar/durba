import { useEffect } from 'react';

/** Starts at the top, for what opens in place of something you had scrolled. */
export const useTop = () => useEffect(() => window.scrollTo({ top: 0, behavior: 'instant' }), []);
