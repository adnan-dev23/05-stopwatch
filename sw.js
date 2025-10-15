const CACHE_NAME = 'stopwatch-cache-v2'; // Updated to v2 to force update
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/script.js',
  '/click.mp3'
];

// Install event: cache the essential files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event: serve files from cache if available
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      }
    )
  );
});