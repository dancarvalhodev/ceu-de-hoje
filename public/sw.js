// Service worker of Céu de Hoje: makes the app installable and shows a friendly page offline.
// Everything else comes from the network, as without it: the score is about the sky of now and
// depends on the logged in user, so an old copy would mislead.

// Change the version when offline.html or its icon change, so the old cache is dropped
const CACHE = 'ceu-de-hoje-v2';
const OFFLINE_URL = '/offline.html';
const PRECACHE = [OFFLINE_URL, '/favicon.svg', '/icons/icon-192.png'];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            const oldKeys = keys.filter((key) => key !== CACHE);

            return Promise.all(oldKeys.map((key) => caches.delete(key)));
        }),
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const request = event.request;

    // Full page loads; Inertia visits are fetch requests and keep their own error handling
    if (request.mode === 'navigate') {
        event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));

        return;
    }

    // The icon and favicon of the offline page: from the network, or the saved copy
    const url = new URL(request.url);
    if (url.origin === self.location.origin && PRECACHE.includes(url.pathname)) {
        event.respondWith(fetch(request).catch(() => caches.match(url.pathname)));
    }
});
