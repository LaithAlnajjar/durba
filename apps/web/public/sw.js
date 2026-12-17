/*
 * Keeps the guides readable without a connection. Pages come from the network first, so they are never
 * out of date while you are online. Build files have a new name whenever they change, so a kept one is
 * always right. Anything under /api is personal and is never kept.
 */
const CACHE = 'durba';
const MOST = 800;
/** How long to wait for the network when there is a kept page, in milliseconds. */
const PATIENCE = 3000;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname, searchParams } = new URL(request.url);
  if (request.method !== 'GET' || origin !== location.origin) return;
  if (pathname.startsWith('/_next/static/')) event.respondWith(keptFirst(request));
  else if (request.mode !== 'navigate' && searchParams.has('_rsc')) {
    // Part of a page. When it fails, Next.js asks for the whole page, which may be kept.
    event.respondWith(inTime(fetch(request)));
  } else if (request.mode === 'navigate' || pathname === '/search-index.json') {
    event.respondWith(networkFirst(request, pathname));
  }
});

async function keptFirst(request) {
  return (await caches.match(request)) ?? keep(request, await fetch(request));
}

/** Kept by path alone, because the filters in an address don't change the page that is sent. */
async function networkFirst(request, pathname) {
  const answer = fetch(request).then((response) => keep(pathname, response));
  const kept = await caches.match(pathname);
  if (!kept) return answer;
  // A bad signal can take minutes to fail. What is kept is better than waiting.
  return inTime(answer).catch(() => kept);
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
