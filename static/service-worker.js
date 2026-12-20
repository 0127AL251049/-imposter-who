
const CACHE_NAME = "imposter-who-v3";

const FILES_TO_CACHE = [
    "/",
    "/static/style.css",
    "/static/words.js",
    "/static/game.js",
    "/static/app.js",
    "/static/manifest.json",
    "/static/icons/icon-192.png",
    "/static/icons/icon-512.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );

    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        })
    );

    self.clients.claim();
});

self.addEventListener("fetch", event => {
    const request = event.request;
    const url = new URL(request.url);

    if (request.method !== "GET") return;

    if (url.origin !== self.location.origin) return;

    if (
        url.pathname === "/start-game" ||
        url.pathname === "/reveal-player" ||
        url.pathname === "/game-results"
    ) {
        return;
    }

    if (request.mode === "navigate") {
        event.respondWith(
            (async () => {
                try {
                    const response = await fetch(request);

                    if (response.ok) {
                        const cache = await caches.open(CACHE_NAME);
                        await cache.put("/", response.clone());
                    }

                    return response;
                } catch (error) {
                    return await caches.match("/") ||
                        new Response(
                            "You are offline. Please connect to the internet.",
                            {
                                headers: {
                                    "Content-Type": "text/plain"
                                }
                            }
                        );
                }
            })()
        );

        return;
    }

    if (url.pathname.startsWith("/static/")) {
        event.respondWith(
            caches.match(request).then(cached => {
                if (cached) return cached;

                return fetch(request).then(response => {
                    if (response.ok) {
                        const copy = response.clone();

                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(request, copy);
                        });
                    }

                    return response;
                });
            })
        );
    }
});
