const CACHE_VERSION = 'os-guide-v1';
const PRECACHE_NAME = `${CACHE_VERSION}-precache`;
const RUNTIME_NAME = `${CACHE_VERSION}-runtime`;

const PRECACHE_URLS = [
    './',
    './index.html',
    './unit1.html',
    './unit2.html',
    './unit3.html',
    './unit4.html',
    './unit5.html',
    './exam.html',
    './styles.css',
    './script.js'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(PRECACHE_NAME)
            .then((cache) => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            const validCacheNames = [PRECACHE_NAME, RUNTIME_NAME];
            return Promise.all(
                keys
                    .filter((key) => !validCacheNames.includes(key))
                    .map((key) => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

function isSameOrigin(url) {
    return new URL(url).origin === self.location.origin;
}

self.addEventListener('fetch', (event) => {
    const { request } = event;

    if (request.method !== 'GET') {
        return;
    }

    if (!isSameOrigin(request.url)) {
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const responseClone = response.clone();
                    caches.open(RUNTIME_NAME).then((cache) => cache.put(request, responseClone));
                    return response;
                })
                .catch(async () => {
                    const cachedPage = await caches.match(request);
                    return cachedPage || caches.match('./index.html');
                })
        );
        return;
    }

    event.respondWith(
        caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(request).then((response) => {
                if (!response || response.status !== 200 || response.type !== 'basic') {
                    return response;
                }

                const responseClone = response.clone();
                caches.open(RUNTIME_NAME).then((cache) => cache.put(request, responseClone));
                return response;
            });
        })
    );
});
