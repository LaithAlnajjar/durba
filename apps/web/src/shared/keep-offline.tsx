'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Keeps each page you open, so it can be read without a connection. `public/sw.js` answers from what is
 * kept. Moving between pages only loads a part of the next one, so the whole page is fetched here.
 */
export function KeepOffline() {
  const pathname = usePathname();
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    const timer = setTimeout(() => void keep(pathname).catch(() => undefined), 3000);
    return () => clearTimeout(timer);
  }, [pathname]);
  return null;
}

async function keep(pathname: string): Promise<void> {
  await navigator.serviceWorker.register('/sw.js');
  const cache = await caches.open('durba');
  const files = performance
    .getEntriesByType('resource')
    .map((entry) => entry.name)
    .filter((url) => url.startsWith(`${location.origin}/_next/static/`));
  const kept = new Set((await cache.keys()).map((request) => request.url));
  await cache.addAll([pathname, ...new Set(files.filter((url) => !kept.has(url)))]);
}
