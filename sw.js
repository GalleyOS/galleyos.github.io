const CACHE_NAME = 'galleyos-cache-v1.62';

// List all the files that the phone needs to save for offline use
const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './logo-192.png',
  './logo-512.png',
  './skyserve/index.html',
  './restock/index.html',
  './briefing/index.html',
  './tdp/index.html'
];

// INSTALL: Force-fetch fresh copies from the server and save for offline use
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache:', CACHE_NAME);
        return Promise.all(
          urlsToCache.map(url =>
            fetch(new Request(url, { cache: 'reload' }))
              .then(response => {
                if (!response.ok) throw new Error(`Failed to fetch ${url}`);
                return cache.put(url, response);
              })
          )
        );
      })
      .then(() => self.skipWaiting())
  );
});

// ACTIVATE: Delete old cache versions and take control of open pages
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys()
      .then(cacheNames => Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      ))
      .then(() => self.clients.claim())
  );
});

// FETCH: Serve files from the cache, fallback to network if not found
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});
