// Offline support for Athar. Pages always try the network first, so a new version is never held
// back; what has been opened before stays readable without a connection.
const CACHE = 'athar-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(['/', '/favicon.svg'])));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Only this site's own files. Photos, fonts and the database go straight to the network.
  if (url.origin !== self.location.origin) return;

  const keep = (response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(request, copy));
    }
    return response;
  };

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(keep)
        .catch(() => caches.match(request).then((hit) => hit || caches.match('/')))
    );
    return;
  }
  // Built files carry a hash in their name, so a cached copy is always the right one.
  event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then(keep)));
});
