/* =========================================================
   SERVICE WORKER
   ---------------------------------------------------------
   Beginner notes:
   A service worker is a script that runs in the background,
   separate from the page. Its superpower is intercepting
   network requests — which is what lets a PWA work OFFLINE.

   Strategy used here: "cache first, then network."
   On install, we download and store all the app's files.
   After that, every request checks the cache first — if it's
   there, we serve it instantly (even with no internet). If
   it's not cached, we fall back to fetching from the network.
   ========================================================= */

const CACHE_NAME = 'calculator-cache-v1';
const FILES_TO_CACHE = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Runs once, when the service worker is first registered
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
  self.skipWaiting(); // activate this version immediately
});

// Runs when a new service worker takes over — good place to clear old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Intercepts every network request the page makes
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request);
    })
  );
});
