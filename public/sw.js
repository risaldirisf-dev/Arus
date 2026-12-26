const CACHE_NAME = 'arus-static-v1';
const MAP_TILE_CACHE = 'arus-offline-maps-v1';

const APP_SHELL_ASSETS = ['./', './index.html', './manifest.json', './icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== MAP_TILE_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// Listen for explicit offline region cache messages from the app
self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || !data.type) return;

  if (data.type === 'CACHE_REGION_PACK' && data.regionId && data.payload) {
    event.waitUntil(
      caches.open(MAP_TILE_CACHE).then((cache) => {
        const res = new Response(JSON.stringify(data.payload), {
          headers: { 'Content-Type': 'application/json', 'X-Arus-Offline': '1' },
        });
        return cache.put(`./offline-regions/${data.regionId}.json`, res);
      })
    );
  }

  if (data.type === 'DELETE_REGION_PACK' && data.regionId) {
    event.waitUntil(
      caches.open(MAP_TILE_CACHE).then((cache) => cache.delete(`./offline-regions/${data.regionId}.json`))
    );
  }
});

// Cache-first for fonts/assets & offline fallback to cached shell
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin && !url.hostname.includes('fonts.g')) {
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', clone));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && (res.status === 200 || res.type === 'opaque')) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => cached || new Response('', { status: 503, statusText: 'Offline' }));
    })
  );
});
