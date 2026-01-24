const CACHE_NAME = 'basmedca-v1';
const urlsToCache = [
  './',
  './index.html',
  './logo.png',
  // Add other assets you want to cache
];

// Install event
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache opened');
        return cache.addAll(urlsToCache);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch event with network-first strategy
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Cache the response
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseClone);
        });
        return response;
      })
      .catch(() => {
        // Fallback to cache
        return caches.match(event.request);
      })
  );
});

// Listen for messages from the page
self.addEventListener('message', event => {
  if (event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});

// Check for updates periodically
self.addEventListener('periodicsync', event => {
  if (event.tag === 'update-check') {
    event.waitUntil(checkForUpdates());
  }
});

async function checkForUpdates() {
  try {
    const response = await fetch('./index.html', { cache: 'no-store' });
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match('./index.html');
    
    if (!cachedResponse) return;
    
    const cachedText = await cachedResponse.text();
    const freshText = await response.text();
    
    if (cachedText !== freshText) {
      // Notify the page about update
      self.clients.matchAll().then(clients => {
        clients.forEach(client => {
          client.postMessage({ action: 'updateAvailable' });
        });
      });
    }
  } catch (error) {
    console.log('Update check failed:', error);
  }
}
