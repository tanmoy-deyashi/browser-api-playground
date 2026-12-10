export const SYNC_TAG = "playground-sync-data";

export const PERIODIC_TAG = "playground-catalog-sync";

const DOWNLOAD_CACHE =
    "browser-playground-background-downloads-v1";

const CATALOG_CACHE =
    "browser-playground-periodic-catalog-v1";

const getDB = () => {
    if (!globalThis.BackgroundDB) {
        throw new Error(
            "Background database is unavailable."
        );
    }

    return globalThis.BackgroundDB;
};

export const getRegistration = async () => {
    if (!("serviceWorker" in navigator)) {
        throw new Error(
            "Service Workers are unsupported."
        );
    }

    const registration =
        await navigator.serviceWorker.getRegistration("/");

    if (!registration?.active) {
        throw new Error(
            "Register and activate the Service Worker first."
        );
    }

    return registration;
};

export const getBackgroundSupport = async () => {
    const registration =
        "serviceWorker" in navigator
            ? await navigator.serviceWorker.getRegistration("/")
            : null;

    return {
        serviceWorker: Boolean(registration?.active),
        backgroundSync: Boolean(registration?.sync),
        backgroundFetch: Boolean(registration?.backgroundFetch),
        periodicSync: Boolean(registration?.periodicSync)
    };
};

const sendWorkerMessage = async (type) => {
    const registration = await getRegistration();

    return new Promise((resolve, reject) => {
        const channel = new MessageChannel();

        const timeout = setTimeout(() => {
            channel.port1.close();

            reject(
                new Error("Service Worker response timed out.")
            );
        }, 30000);

        channel.port1.onmessage = ({ data }) => {
            clearTimeout(timeout);
            channel.port1.close();

            if (data.success) {
                resolve(data);
            } else {
                reject(new Error(data.message));
            }
        };

        try {
            registration.active.postMessage(
                { type },
                [channel.port2]
            );
        } catch (error) {
            clearTimeout(timeout);
            channel.port1.close();
            reject(error);
        }
    });
};

// ========================================
// BACKGROUND SYNC
// ========================================

export const queueSubmission = async (payload) => {
    const record = {
        id: crypto.randomUUID(),
        title: payload.title.trim(),
        description: payload.description.trim(),
        status: "pending",
        attempts: 0,
        createdAt: new Date().toISOString()
    };

    await getDB().put("queue", record);

    let scheduled = false;
    let schedulingError = null;

    try {
        const registration = await getRegistration();

        if (registration.sync) {
            await registration.sync.register(SYNC_TAG);
            scheduled = true;
        }
    } catch (error) {
        schedulingError = error.message;
    }

    return {
        record,
        scheduled,
        schedulingError
    };
};

export const getQueue = () => {
    return getDB().getAll("queue");
};

export const syncNow = () => {
    return sendWorkerMessage("SYNC_NOW");
};

export const getSyncTags = async () => {
    const registration = await getRegistration();

    return registration.sync
        ? registration.sync.getTags()
        : [];
};

// ========================================
// BACKGROUND FETCH
// ========================================

export const startBackgroundDownload = async (size) => {
    const registration = await getRegistration();

    if (!registration.backgroundFetch) {
        throw new Error(
            "Background Fetch is unavailable."
        );
    }

    if (![1, 5, 10, 20].includes(size)) {
        throw new Error("Invalid file size.");
    }

    const id = crypto.randomUUID();

    const download = {
        id,
        size,
        filename: `demo-${size}mb.bin`,
        status: "starting",
        downloaded: 0,
        downloadTotal: size * 1024 * 1024,
        createdAt: new Date().toISOString()
    };

    await getDB().put("downloads", download);

    try {
        const request = new Request(
            `/api/background/download?size=${size}`,
            {
                method: "GET",
                credentials: "omit"
            }
        );

        return await registration.backgroundFetch.fetch(
            id,
            [request],
            {
                title: `Downloading ${size} MB file`,
                downloadTotal: download.downloadTotal,
                icons: [
                    {
                        src: "/icons/icon-192.png",
                        sizes: "192x192",
                        type: "image/png"
                    }
                ]
            }
        );

    } catch (error) {
        await getDB().put("downloads", {
            ...download,
            status: "failed",
            error: error.message
        });

        throw error;
    }
};

export const getDownloads = async () => {
    const records = await getDB().getAll("downloads");

    let registration;

    try {
        registration = await getRegistration();
    } catch {
        return records;
    }

    if (!registration.backgroundFetch) {
        return records;
    }

    return Promise.all(
        records.map(async (record) => {
            if (!["starting", "downloading"].includes(record.status)) {
                return record;
            }

            const active =
                await registration.backgroundFetch.get(record.id);

            if (!active) {
                // Completion events may still be processing.
                return (
                    await getDB().get("downloads", record.id)
                ) || record;
            }

            return {
                ...record,
                status: active.result || "downloading",
                downloaded: active.downloaded,
                downloadTotal: active.downloadTotal,
                failureReason: active.failureReason
            };
        })
    );
};

export const abortDownload = async (id) => {
    const registration = await getRegistration();

    const download =
        await registration.backgroundFetch?.get(id);

    if (!download) {
        throw new Error("Active download not found.");
    }

    const aborted = await download.abort();

    if (!aborted) {
        throw new Error("Download could not be aborted.");
    }

    return aborted;
};

export const saveDownloadedFile = async (record) => {
    const cache = await caches.open(DOWNLOAD_CACHE);

    const response = await cache.match(
        `/background-downloads/${record.id}`
    );

    if (!response) {
        throw new Error("Downloaded file not found.");
    }

    const blob = await response.blob();

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = record.filename || "download.bin";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
};

export const deleteDownloadedFile = async (record) => {
    if (["starting", "downloading"].includes(record.status)) {
        throw new Error("Abort the active download first.");
    }

    const cache = await caches.open(DOWNLOAD_CACHE);

    await cache.delete(
        `/background-downloads/${record.id}`
    );

    await getDB().remove("downloads", record.id);
};

// ========================================
// PERIODIC BACKGROUND SYNC
// ========================================

export const registerPeriodicSync = async (hours = 12) => {
    const registration = await getRegistration();

    if (!registration.periodicSync) {
        throw new Error(
            "Periodic Background Sync is unavailable."
        );
    }

    if (![1, 6, 12, 24].includes(hours)) {
        throw new Error("Invalid interval.");
    }

    await registration.periodicSync.register(
        PERIODIC_TAG,
        {
            minInterval: hours * 60 * 60 * 1000
        }
    );
};

export const unregisterPeriodicSync = async () => {
    const registration = await getRegistration();

    if (registration.periodicSync) {
        await registration.periodicSync.unregister(
            PERIODIC_TAG
        );
    }
};

export const getPeriodicTags = async () => {
    const registration = await getRegistration();

    return registration.periodicSync
        ? registration.periodicSync.getTags()
        : [];
};

export const getPeriodicPermission = async () => {
    try {
        const permission = await navigator.permissions.query({
            name: "periodic-background-sync"
        });

        return permission.state;
    } catch {
        return "unavailable";
    }
};

export const refreshCatalogNow = () => {
    return sendWorkerMessage("REFRESH_CATALOG");
};

export const getCachedCatalog = async () => {
    const cache = await caches.open(CATALOG_CACHE);

    const response = await cache.match(
        "/api/background/catalog"
    );

    return response ? response.json() : null;
};

export const getSyncLogs = async () => {
    const logs = await getDB().getAll("logs");

    return logs.sort(
        (a, b) => b.startedAt.localeCompare(a.startedAt)
    );
};

export const clearSyncLogs = () => {
    return getDB().clear("logs");
};