import {
    useCallback,
    useEffect,
    useMemo,
    useState
} from "react";

import { PWAContext } from "./pwaContext";

import {
    getDisplayMode,
    getServiceWorkerRegistration,
    isServiceWorkerSupported,
    registerServiceWorker
} from "../utilities/serviceWorker";

const PWAProvider = ({ children }) => {
    const [installPrompt, setInstallPrompt] =
        useState(null);

    const [online, setOnline] = useState(
        navigator.onLine
    );

    const [displayMode, setDisplayMode] = useState(
        getDisplayMode
    );

    const [registration, setRegistration] =
        useState(null);

    const [workerState, setWorkerState] =
        useState("not-registered");

    const [updateAvailable, setUpdateAvailable] =
        useState(false);

    const [error, setError] = useState("");

    const supported = isServiceWorkerSupported();

    const refreshRegistration = useCallback(async () => {
        const current =
            await getServiceWorkerRegistration();

        setRegistration(current || null);

        setWorkerState(
            current?.installing?.state ||
            current?.waiting?.state ||
            current?.active?.state ||
            "not-registered"
        );

        setUpdateAvailable(
            Boolean(current?.waiting)
        );

        return current;
    }, []);

    /**
     * PWA installation and network events.
     */
    useEffect(() => {
        const handleBeforeInstallPrompt = (event) => {
            event.preventDefault();
            setInstallPrompt(event);
        };

        const handleInstalled = () => {
            setInstallPrompt(null);
            setDisplayMode(getDisplayMode());
        };

        const handleOnline = () => setOnline(true);
        const handleOffline = () => setOnline(false);

        const mediaQueries = [
            "fullscreen",
            "standalone",
            "minimal-ui",
            "browser"
        ].map((mode) => {
            return window.matchMedia(
                `(display-mode: ${mode})`
            );
        });

        const handleDisplayChange = () => {
            setDisplayMode(getDisplayMode());
        };

        window.addEventListener(
            "beforeinstallprompt",
            handleBeforeInstallPrompt
        );

        window.addEventListener(
            "appinstalled",
            handleInstalled
        );

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        mediaQueries.forEach((query) => {
            query.addEventListener(
                "change",
                handleDisplayChange
            );
        });

        return () => {
            window.removeEventListener(
                "beforeinstallprompt",
                handleBeforeInstallPrompt
            );

            window.removeEventListener(
                "appinstalled",
                handleInstalled
            );

            window.removeEventListener(
                "online",
                handleOnline
            );

            window.removeEventListener(
                "offline",
                handleOffline
            );

            mediaQueries.forEach((query) => {
                query.removeEventListener(
                    "change",
                    handleDisplayChange
                );
            });
        };
    }, []);

    /**
     * Register automatically in production builds.
     *
     * Development registration is available manually
     * from the Service Worker Playground.
     */
    useEffect(() => {
        if (!supported) return;

        let active = true;

        const initialize = async () => {
            try {
                if (import.meta.env.PROD) {
                    await registerServiceWorker();
                }

                if (active) {
                    await refreshRegistration();
                }
            } catch (err) {
                if (active) {
                    setError(err.message);
                }
            }
        };

        initialize();

        return () => {
            active = false;
        };
    }, [supported, refreshRegistration]);

    /**
     * Monitor Service Worker lifecycle changes.
     */
    useEffect(() => {
        if (!registration) return;

        const watchedWorkers = new Map();

        const watchWorker = (worker) => {
            if (!worker || watchedWorkers.has(worker)) {
                return;
            }

            const handleStateChange = () => {
                setWorkerState(worker.state);

                setUpdateAvailable(
                    Boolean(registration.waiting)
                );
            };

            worker.addEventListener(
                "statechange",
                handleStateChange
            );

            watchedWorkers.set(
                worker,
                handleStateChange
            );

            handleStateChange();
        };

        const handleUpdateFound = () => {
            watchWorker(registration.installing);
        };

        watchWorker(registration.active);
        watchWorker(registration.waiting);
        watchWorker(registration.installing);

        registration.addEventListener(
            "updatefound",
            handleUpdateFound
        );

        return () => {
            registration.removeEventListener(
                "updatefound",
                handleUpdateFound
            );

            watchedWorkers.forEach(
                (handler, worker) => {
                    worker.removeEventListener(
                        "statechange",
                        handler
                    );
                }
            );
        };
    }, [registration]);

    /**
     * Reload when a new worker takes control.
     */
    useEffect(() => {
        if (!supported) return;

        let previousController =
            navigator.serviceWorker.controller;

        const handleControllerChange = () => {
            const currentController =
                navigator.serviceWorker.controller;

            if (
                previousController &&
                currentController &&
                previousController !== currentController
            ) {
                window.location.reload();
                return;
            }

            previousController = currentController;

            refreshRegistration().catch((err) => {
                setError(err.message);
            });
        };

        navigator.serviceWorker.addEventListener(
            "controllerchange",
            handleControllerChange
        );

        return () => {
            navigator.serviceWorker.removeEventListener(
                "controllerchange",
                handleControllerChange
            );
        };
    }, [supported, refreshRegistration]);

    /**
     * Trigger browser installation dialog.
     */
    const install = useCallback(async () => {
        if (!installPrompt) {
            return {
                outcome: "unavailable"
            };
        }

        try {
            await installPrompt.prompt();

            return await installPrompt.userChoice;
        } finally {
            setInstallPrompt(null);
        }
    }, [installPrompt]);

    const value = useMemo(() => ({
        supported,
        online,
        displayMode,
        registration,
        workerState,
        updateAvailable,
        canInstall: Boolean(installPrompt),
        isStandalone: displayMode === "standalone",
        error,
        install,
        refreshRegistration
    }), [
        supported,
        online,
        displayMode,
        registration,
        workerState,
        updateAvailable,
        installPrompt,
        error,
        install,
        refreshRegistration
    ]);

    return (
        <PWAContext.Provider value={value}>
            {children}
        </PWAContext.Provider>
    );
};

export default PWAProvider;