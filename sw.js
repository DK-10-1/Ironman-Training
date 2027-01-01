const CACHE_NAME = 'ironman-training-v4'; // Change v2 -> v3 anytime you make big app updates
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

// Save the basic app files on install
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL))
  );
});

// Delete old saved cache versions when the new one activates
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Keep training data and the main page fresh
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Always fetch live JSON from the internet (never serve stale workout data)
  if (url.pathname.includes('/data/') && url.pathname.endsWith('.json')) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Try the internet first for the main page; fall back to cache only if offline
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
