'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const OFFLINE_CACHE = 'durba-v2';
const MAX_CACHED_ENTRIES = 800;
const SKIP_PATHS = new Set(['/', '/login', '/register', '/healthz']);

let registration: Promise<ServiceWorkerRegistration> | undefined;

/**
 * Keeps each static page you open, so it can be read without a connection. `public/sw.js` answers
 * from what is kept. Moving between pages only loads an RSC payload, so the full HTML is cached here.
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
  registration ??= navigator.serviceWorker.register('/sw.js');
  await registration;
  if (SKIP_PATHS.has(pathname)) return;
  const cache = await caches.open(OFFLINE_CACHE);
  const files = performance
    .getEntriesByType('resource')
    .map((entry) => entry.name)
    .filter((url) => url.startsWith(`${location.origin}/_next/static/`));
  const kept = new Set((await cache.keys()).map((request) => request.url));
  const targets = [pathname, ...new Set(files.filter((url) => !kept.has(url)))];
  await Promise.allSettled(targets.map((url) => cache.add(url)));
  const keys = await cache.keys();
  if (keys.length > MAX_CACHED_ENTRIES) {
    await Promise.all(
      keys.slice(0, keys.length - MAX_CACHED_ENTRIES).map((old) => cache.delete(old)),
    );
  }
}
