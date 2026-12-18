/*
 * Keeps opened guides and problems readable without a connection. Pages come from the network first,
 * so they are never out of date while you are online. Build files have content-hashed names, so a
 * kept one is always valid. Anything under /api, /login, /register, /healthz, or / (which varies by
 * sign-in state) is never cached.
 */
const CACHE = 'durba-v2';
const MOST = 800;
const OFFLINE_PAGE = '/offline';
const UNCACHEABLE_PATHS = new Set(['/', '/login', '/register', '/healthz']);
const STATIC_ASSETS = new Set([
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable.png',
  '/manifest.webmanifest',
]);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(OFFLINE_PAGE).catch(() => undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((name) => name !== CACHE).map((old) => caches.delete(old))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== location.origin) return;
  if (pathname.startsWith('/api/')) return;
  if (pathname.startsWith('/_next/static/') || STATIC_ASSETS.has(pathname)) {
    event.respondWith(keptFirst(request));
  } else if (pathname === '/search-index.json') {
    event.respondWith(networkFirst(request, pathname, false));
  } else if (request.mode === 'navigate' && !UNCACHEABLE_PATHS.has(pathname)) {
    event.respondWith(networkFirst(request, pathname, true));
  }
});

async function keptFirst(request) {
  return (await caches.match(request)) ?? keep(request, await fetch(request));
}

/** Kept by path alone, because filters in a query string don't change the HTML that is sent. */
async function networkFirst(request, pathname, fallbackToOffline) {
  try {
    return await keep(pathname, await fetch(request));
  } catch (error) {
    const kept = await caches.match(pathname);
    if (kept) return kept;
    if (fallbackToOffline) {
      const offline = await caches.match(OFFLINE_PAGE);
      if (offline) return offline;
    }
    throw error;
  }
}

async function keep(key, response) {
  if (response.ok && !response.redirected) {
    const cache = await caches.open(CACHE);
    await cache.put(key, response.clone());
    const keys = await cache.keys();
    await Promise.all(
      keys.slice(0, Math.max(0, keys.length - MOST)).map((old) => cache.delete(old)),
    );
  }
  return response;
}
