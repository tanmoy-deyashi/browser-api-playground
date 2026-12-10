export const PWA_CACHE_PREFIX =
    "browser-playground-pwa-";

export const isServiceWorkerSupported = () => {
    return (
        "serviceWorker" in navigator &&
        window.isSecureContext
    );
};

export const registerServiceWorker = async () => {
    if (!isServiceWorkerSupported()) {
        throw new Error(
            "Service Workers are not supported."
        );
    }

    return navigator.serviceWorker.register(
        "/service-worker.js",
        {
            scope: "/",
            updateViaCache: "none"
        }
    );
};

export const getServiceWorkerRegistration = async () => {
    if (!isServiceWorkerSupported()) {
        return null;
    }

    return navigator.serviceWorker.getRegistration("/");
};

export const unregisterServiceWorker = async () => {
    const registration =
        await getServiceWorkerRegistration();

    if (!registration) {
        return false;
    }

    return registration.unregister();
};

export const updateServiceWorker = async () => {
    const registration =
        await getServiceWorkerRegistration();

    if (!registration) {
        throw new Error(
            "Service Worker is not registered."
        );
    }

    await registration.update();

    return registration;
};

export const activateWaitingWorker = async () => {
    const registration =
        await getServiceWorkerRegistration();

    if (!registration?.waiting) {
        return false;
    }

    registration.waiting.postMessage({
        type: "SKIP_WAITING"
    });

    return true;
};

export const getPWACaches = async () => {
    if (!("caches" in window)) {
        return [];
    }

    const cacheNames = await caches.keys();

    const pwaCaches = cacheNames.filter(
        (name) => name.startsWith(PWA_CACHE_PREFIX)
    );

    return Promise.all(
        pwaCaches.map(async (name) => {
            const cache = await caches.open(name);
            const requests = await cache.keys();

            return {
                name,
                count: requests.length,
                entries: requests.map(
                    (request) => request.url
                )
            };
        })
    );
};

export const clearPWACaches = async () => {
    const pwaCaches = await getPWACaches();

    return Promise.all(
        pwaCaches.map(
            ({ name }) => caches.delete(name)
        )
    );
};

export const getDisplayMode = () => {
    const modes = [
        "fullscreen",
        "standalone",
        "minimal-ui",
        "browser"
    ];

    return modes.find((mode) => {
        return window.matchMedia(
            `(display-mode: ${mode})`
        ).matches;
    }) || "browser";
};

export const getServiceWorkerVersion = async () => {
    const registration =
        await getServiceWorkerRegistration();

    const worker = registration?.active;

    if (!worker) {
        return null;
    }

    return new Promise((resolve, reject) => {
        const channel = new MessageChannel();

        const timeout = setTimeout(() => {
            channel.port1.close();

            reject(
                new Error("Service Worker response timed out.")
            );
        }, 3000);

        channel.port1.onmessage = (event) => {
            clearTimeout(timeout);
            channel.port1.close();
            resolve(event.data);
        };

        try {
            worker.postMessage(
                { type: "GET_VERSION" },
                [channel.port2]
            );
        } catch (error) {
            clearTimeout(timeout);
            channel.port1.close();
            reject(error);
        }
    });
};