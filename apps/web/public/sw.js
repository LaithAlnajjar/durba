/*
 * Keeps opened pages usable without a connection: the guides and problems, and Today, Train, Food and
 * Trend, whose data the phone keeps itself. Pages come from the network first, so they are never out of
 * date while you are online, but a bad signal gets 3 seconds before the kept page is shown. Build files
 * have content-hashed names, so a kept one is always valid. Anything under /api is personal and is never
 * kept, and neither are /login, /register and /healthz.
 */
const CACHE = 'durba-v3';
const MOST = 800;
/** How long to wait for the network when there is a kept page, in milliseconds. */
const PATIENCE = 3000;
const OFFLINE_PAGE = '/offline';
const UNCACHEABLE_PATHS = new Set(['/login', '/register', '/healthz']);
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
  const { origin, pathname, searchParams } = new URL(request.url);
  if (request.method !== 'GET' || origin !== location.origin) return;
  if (pathname.startsWith('/api/')) return;
  if (pathname.startsWith('/_next/static/') || STATIC_ASSETS.has(pathname)) {
    event.respondWith(keptFirst(request));
  } else if (request.mode !== 'navigate' && searchParams.has('_rsc')) {
    // Part of a page. When it fails, Next.js asks for the whole page, which may be kept.
    event.respondWith(inTime(fetch(request)));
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
  const answer = fetch(request).then((response) => keep(pathname, response));
  const kept = await caches.match(pathname);
  try {
    // A bad signal can take minutes to fail. What is kept is better than waiting.
    return await (kept ? inTime(answer) : answer);
  } catch (error) {
    if (kept) return kept;
    if (fallbackToOffline) {
      const offline = await caches.match(OFFLINE_PAGE);
      if (offline) return offline;
    }
    throw error;
  }
}

function inTime(answer) {
  return Promise.race([
    answer,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Too slow')), PATIENCE)),
  ]);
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
