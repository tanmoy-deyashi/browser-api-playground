const checkSupport = (callback) => {
    try {
        return Boolean(callback());
    } catch {
        return false;
    }
};

export const getBrowserSupport = () => {
    const checks = [
        {
            name: "Local Storage",
            check: () => Boolean(window.localStorage),
        },
        {
            name: "Session Storage",
            check: () => Boolean(window.sessionStorage),
        },
        {
            name: "Cookies",
            check: () => navigator.cookieEnabled,
        },
        {
            name: "IndexedDB",
            check: () => "indexedDB" in window,
        },
        {
            name: "Cache Storage",
            check: () => "caches" in window,
        },
        {
            name: "Storage Manager",
            check: () => "storage" in navigator,
        },
        {
            name: "Storage Buckets",
            check: () => "storageBuckets" in navigator,
        },
        {
            name: "Service Workers",
            check: () => "serviceWorker" in navigator,
        },
        {
            name: "Background Sync",
            check: () =>
                "ServiceWorkerRegistration" in window &&
                "sync" in ServiceWorkerRegistration.prototype,
        },
        {
            name: "Background Fetch",
            check: () =>
                "ServiceWorkerRegistration" in window &&
                "backgroundFetch" in
                    ServiceWorkerRegistration.prototype,
        },
        {
            name: "Periodic Background Sync",
            check: () =>
                "ServiceWorkerRegistration" in window &&
                "periodicSync" in
                    ServiceWorkerRegistration.prototype,
        },
        {
            name: "Notifications",
            check: () => "Notification" in window,
        },
        {
            name: "Push Messaging",
            check: () => "PushManager" in window,
        },
        {
            name: "Payment Request",
            check: () => "PaymentRequest" in window,
        },
        {
            name: "Reporting Observer",
            check: () => "ReportingObserver" in window,
        },
        {
            name: "Speculation Rules",
            check: () =>
                HTMLScriptElement.supports?.("speculationrules"),
        },
        {
            name: "Broadcast Channel",
            check: () => "BroadcastChannel" in window,
        },
        {
            name: "Web Locks",
            check: () => "locks" in navigator,
        },
        {
            name: "WebMCP",
            check: () => "modelContext" in navigator,
        },
        {
            name: "Secure Context",
            check: () => window.isSecureContext,
        },
    ];

    return checks.map(({ name, check }) => ({
        name,
        supported: checkSupport(check),
    }));
};