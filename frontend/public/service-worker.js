importScripts(
    "/workers/background-db.js",
    "/workers/background-sync.js",
    "/workers/background-fetch.js",
    "/workers/periodic-sync.js"
);

const VERSION = "v1.1";

const CACHE_PREFIX = "browser-playground-pwa-";

const STATIC_CACHE = `${CACHE_PREFIX}static-${VERSION}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}runtime-${VERSION}`;

const OFFLINE_URL = "/offline.html";

const PRECACHE_ASSETS = [
    OFFLINE_URL,
    "/manifest.json",
    "/icons/icon-192.png",
    "/icons/icon-512.png"
];

/**
 * INSTALL EVENT
 *
 * Prepare resources required by the Service Worker.
 */
self.addEventListener("install", (event) => {
    console.log("[Service Worker] Installing:", VERSION);

    event.waitUntil(
        caches.open(STATIC_CACHE).then((cache) => {
            return cache.addAll(PRECACHE_ASSETS);
        })
    );
});

/**
 * ACTIVATE EVENT
 *
 * Remove outdated caches belonging to this PWA.
 */
self.addEventListener("activate", (event) => {
    console.log("[Service Worker] Activating:", VERSION);

    event.waitUntil(
        (async () => {
            const cacheNames = await caches.keys();

            const activeCaches = [
                STATIC_CACHE,
                RUNTIME_CACHE
            ];

            await Promise.all(
                cacheNames
                    .filter((name) => {
                        return (
                            name.startsWith(CACHE_PREFIX) &&
                            !activeCaches.includes(name)
                        );
                    })
                    .map((name) => caches.delete(name))
            );

            await self.clients.claim();

            console.log("[Service Worker] Activated");
        })()
    );
});

/**
 * Check whether a response is safe to cache.
 */
const isCacheableResponse = (response) => {
    if (!response || !response.ok) {
        return false;
    }

    if (response.status !== 200 || response.redirected) {
        return false;
    }

    if (response.type !== "basic") {
        return false;
    }

    const cacheControl =
        response.headers.get("Cache-Control") || "";

    if (/no-store|private/i.test(cacheControl)) {
        return false;
    }

    return true;
};

/**
 * CACHE FIRST STRATEGY
 *
 * Intended for public, versioned static resources.
 */
const cacheFirst = async (request) => {
    const cache = await caches.open(RUNTIME_CACHE);

    const cachedResponse = await cache.match(request);

    if (cachedResponse) {
        console.log(
            "[Service Worker] Cache hit:",
            request.url
        );

        return cachedResponse;
    }

    const response = await fetch(request);

    if (isCacheableResponse(response)) {
        try {
            await cache.put(request, response.clone());
        } catch (error) {
            console.warn(
                "[Service Worker] Cache write failed:",
                error
            );
        }
    }

    return response;
};

/**
 * NETWORK FIRST NAVIGATION
 *
 * Always request the current application page.
 * Use the offline fallback if the network fails.
 */
const handleNavigation = async (request) => {
    try {
        return await fetch(request);
    } catch {
        const cache = await caches.open(STATIC_CACHE);

        const offlineResponse = await cache.match(
            OFFLINE_URL
        );

        return offlineResponse || new Response(
            "You are currently offline.",
            {
                status: 503,
                headers: {
                    "Content-Type": "text/plain"
                }
            }
        );
    }
};

/**
 * FETCH EVENT
 */
self.addEventListener("fetch", (event) => {
    const request = event.request;
    const url = new URL(request.url);

    // Do not intercept POST, PUT, PATCH or DELETE.
    if (request.method !== "GET") {
        return;
    }

    // Do not intercept cross-origin resources.
    if (url.origin !== self.location.origin) {
        return;
    }

    // Never cache backend API responses here.
    if (
        url.pathname === "/api" ||
        url.pathname.startsWith("/api/")
    ) {
        return;
    }

    // Handle browser navigation requests.
    if (request.mode === "navigate") {
        event.respondWith(
            handleNavigation(request)
        );

        return;
    }

    // Serve explicitly precached public resources.
    if (PRECACHE_ASSETS.includes(url.pathname)) {
        event.respondWith(
            (async () => {
                const cache = await caches.open(
                    STATIC_CACHE
                );

                return (
                    await cache.match(request) ||
                    await fetch(request)
                );
            })()
        );

        return;
    }

    // Cache production Vite build assets.
    if (url.pathname.startsWith("/assets/")) {
        event.respondWith(
            cacheFirst(request)
        );
    }
});

/**
 * MESSAGE EVENT
 *
 * Receive commands from the frontend.
 */
self.addEventListener("message", (event) => {
    const { type } = event.data || {};

    switch (type) {
        case "SKIP_WAITING":
            event.waitUntil(self.skipWaiting());
            break;

        case "GET_VERSION":
            event.ports[0]?.postMessage({
                version: VERSION,
                staticCache: STATIC_CACHE,
                runtimeCache: RUNTIME_CACHE
            });
            break;

        default:
            console.log(
                "[Service Worker] Unknown message:",
                type
            );
    }
});