(() => {
    const DOWNLOAD_CACHE =
        "browser-playground-background-downloads-v1";

    const saveStatus = async (registration, status, extra = {}) => {
        const previous = await self.BackgroundDB.get(
            "downloads",
            registration.id
        );

        await self.BackgroundDB.put("downloads", {
            ...previous,
            id: registration.id,
            status,
            downloaded: registration.downloaded,
            downloadTotal: registration.downloadTotal,
            failureReason: registration.failureReason,
            updatedAt: new Date().toISOString(),
            ...extra
        });
    };

    self.addEventListener(
        "backgroundfetchsuccess",
        (event) => {
            event.waitUntil(
                (async () => {
                    const registration = event.registration;

                    try {
                        const records =
                            await registration.matchAll();

                        const cache = await caches.open(
                            DOWNLOAD_CACHE
                        );

                        const savedFiles = [];

                        for (const record of records) {
                            const response =
                                await record.responseReady;

                            if (!response.ok) {
                                throw new Error(
                                    "Downloaded response is invalid."
                                );
                            }

                            const url = new URL(
                                record.request.url
                            );

                            if (
                                url.origin !== self.location.origin ||
                                url.pathname !== "/api/background/download"
                            ) {
                                throw new Error(
                                    "Unexpected download URL."
                                );
                            }

                            // Unique cache key for each download.
                            const cacheKey =
                                `/background-downloads/${registration.id}`;

                            await cache.put(
                                cacheKey,
                                response.clone()
                            );

                            savedFiles.push(cacheKey);
                        }

                        await saveStatus(
                            registration,
                            "completed",
                            { files: savedFiles }
                        );

                        await event.updateUI({
                            title: "Download completed"
                        });

                    } catch (error) {
                        await saveStatus(
                            registration,
                            "failed",
                            { error: error.message }
                        );
                    }
                })()
            );
        }
    );

    self.addEventListener(
        "backgroundfetchfail",
        (event) => {
            event.waitUntil(
                saveStatus(
                    event.registration,
                    "failed"
                )
            );
        }
    );

    self.addEventListener(
        "backgroundfetchabort",
        (event) => {
            event.waitUntil(
                saveStatus(
                    event.registration,
                    "aborted"
                )
            );
        }
    );

    self.addEventListener(
        "backgroundfetchclick",
        (event) => {
            event.waitUntil(
                (async () => {
                    const windows = await self.clients.matchAll({
                        type: "window",
                        includeUncontrolled: true
                    });

                    const target = new URL(
                        "/background-fetch",
                        self.location.origin
                    ).href;

                    const existing = windows.find(
                        (client) => client.url === target
                    );

                    if (existing) {
                        await existing.focus();
                    } else {
                        await self.clients.openWindow(target);
                    }
                })()
            );
        }
    );
})();