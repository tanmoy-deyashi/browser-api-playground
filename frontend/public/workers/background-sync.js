(() => {
    const SYNC_TAG = "playground-sync-data";

    let processingPromise = null;

    const processQueue = async () => {
        const records = await self.BackgroundDB.getAll(
            "queue"
        );

        const pending = records.filter(
            (record) => record.status === "pending"
        );

        let retryRequired = false;

        for (const record of pending) {
            try {
                const response = await fetch(
                    "/api/background/sync",
                    {
                        method: "POST",
                        credentials: "omit",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            id: record.id,
                            title: record.title,
                            description: record.description
                        })
                    }
                );

                if (
                    response.status >= 400 &&
                    response.status < 500 &&
                    ![408, 429].includes(response.status)
                ) {
                    await self.BackgroundDB.put("queue", {
                        ...record,
                        status: "failed",
                        error: `HTTP ${response.status}`,
                        attempts: (record.attempts || 0) + 1
                    });

                    continue;
                }

                if (!response.ok) {
                    throw new Error(
                        `HTTP ${response.status}`
                    );
                }

                const result = await response.json();

                if (!result.success) {
                    throw new Error(
                        "Synchronization unsuccessful."
                    );
                }

                await self.BackgroundDB.put("queue", {
                    ...record,
                    status: "synced",
                    attempts: (record.attempts || 0) + 1,
                    syncedAt: new Date().toISOString(),
                    error: null
                });

            } catch (error) {
                retryRequired = true;

                await self.BackgroundDB.put("queue", {
                    ...record,
                    status: "pending",
                    attempts: (record.attempts || 0) + 1,
                    error: error.message
                });
            }
        }

        if (retryRequired) {
            throw new Error(
                "Some records require another sync attempt."
            );
        }
    };

    const runSync = () => {
        if (!processingPromise) {
            processingPromise = processQueue()
                .finally(() => {
                    processingPromise = null;
                });
        }

        return processingPromise;
    };

    self.addEventListener("sync", (event) => {
        if (event.tag !== SYNC_TAG) return;

        event.waitUntil(runSync());
    });

    // Manual fallback for unsupported browsers.
    self.addEventListener("message", (event) => {
        if (event.data?.type !== "SYNC_NOW") return;

        event.waitUntil(
            runSync()
                .then(() => {
                    event.ports[0]?.postMessage({
                        success: true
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