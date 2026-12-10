(() => {
    const PERIODIC_TAG = "playground-catalog-sync";

    const CATALOG_CACHE =
        "browser-playground-periodic-catalog-v1";

    const CATALOG_URL = "/api/background/catalog";

    let refreshPromise = null;

    const refreshCatalog = async (source) => {
        const startedAt = new Date().toISOString();

        try {
            const response = await fetch(CATALOG_URL, {
                cache: "no-store",
                credentials: "omit"
            });

            if (!response.ok) {
                throw new Error(
                    `HTTP ${response.status}`
                );
            }

            const data = await response.clone().json();

            if (
                !data.success ||
                !Array.isArray(data.products)
            ) {
                throw new Error(
                    "Invalid catalog response."
                );
            }

            const cache = await caches.open(
                CATALOG_CACHE
            );

            // Explicitly cache this known public demo endpoint.
            await cache.put(
                CATALOG_URL,
                response
            );

            await self.BackgroundDB.put("logs", {
                id: crypto.randomUUID(),
                type: "periodic-sync",
                source,
                status: "success",
                startedAt,
                completedAt: new Date().toISOString(),
                productCount: data.products.length
            });

            return data;

        } catch (error) {
            await self.BackgroundDB.put("logs", {
                id: crypto.randomUUID(),
                type: "periodic-sync",
                source,
                status: "failed",
                startedAt,
                completedAt: new Date().toISOString(),
                error: error.message
            });

            throw error;
        }
    };

    const runRefresh = (source) => {
        if (!refreshPromise) {
            refreshPromise = refreshCatalog(source)
                .finally(() => {
                    refreshPromise = null;
                });
        }

        return refreshPromise;
    };

    self.addEventListener("periodicsync", (event) => {
        if (event.tag !== PERIODIC_TAG) return;

        event.waitUntil(
            runRefresh("periodic")
        );
    });

    // Manual demonstration for unsupported browsers.
    self.addEventListener("message", (event) => {
        if (event.data?.type !== "REFRESH_CATALOG") {
            return;
        }

        event.waitUntil(
            runRefresh("manual")
                .then((data) => {
                    event.ports[0]?.postMessage({
                        success: true,
                        data
                    });
                })
                .catch((error) => {
                    event.ports[0]?.postMessage({
                        success: false,
                        message: error.message
                    });
                })
        );
    });
})();