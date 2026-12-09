export const CACHE_NAME = "browser-playground-cache-v1";

const getCache = async () => {
    if (!("caches" in window)) {
        throw new Error("Cache Storage is unavailable.");
    }

    return caches.open(CACHE_NAME);
};

const createRequest = (url) => {
    const parsedUrl = new URL(url, window.location.origin);

    // Restrict caching to our public demo endpoint.
    if (
        parsedUrl.origin !== window.location.origin ||
        parsedUrl.pathname !== "/api/demo/data"
    ) {
        throw new Error(
            "Only the public playground demo endpoint can be cached."
        );
    }

    return new Request(parsedUrl.href, {
        method: "GET",
        credentials: "omit",
    });
};

export const getCachedEntries = async () => {
    const cache = await getCache();
    const requests = await cache.keys();

    return Promise.all(
        requests.map(async (request) => {
            const response = await cache.match(request);

            return {
                url: request.url,
                method: request.method,
                status: response?.status,
                contentType:
                    response?.headers.get("content-type"),
            };
        })
    );
};

export const fetchAndCache = async (url) => {
    const cache = await getCache();
    const request = createRequest(url);

    const response = await fetch(request, {
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error(
            `HTTP request failed: ${response.status}`
        );
    }

    await cache.put(request, response.clone());

    return response;
};

export const readCachedResponse = async (url) => {
    const cache = await getCache();
    const request = createRequest(url);

    return cache.match(request);
};

export const deleteCachedResponse = async (url) => {
    const cache = await getCache();

    return cache.delete(createRequest(url));
};

export const clearPlaygroundCache = async () => {
    return caches.delete(CACHE_NAME);
};

export const executeCachingStrategy = async (
    url,
    strategy
) => {
    switch (strategy) {
        case "cache-first": {
            const cached = await readCachedResponse(url);

            if (cached) {
                return {
                    source: "Cache",
                    response: cached,
                };
            }

            return {
                source: "Network",
                response: await fetchAndCache(url),
            };
        }

        case "network-first": {
            try {
                return {
                    source: "Network",
                    response: await fetchAndCache(url),
                };
            } catch (error) {
                const cached = await readCachedResponse(url);

                if (!cached) throw error;

                return {
                    source: "Cache fallback",
                    response: cached,
                };
            }
        }

        case "cache-only": {
            const cached = await readCachedResponse(url);

            if (!cached) {
                throw new Error("No cached response found.");
            }

            return {
                source: "Cache",
                response: cached,
            };
        }

        default:
            throw new Error("Invalid caching strategy.");
    }
};