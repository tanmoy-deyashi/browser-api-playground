import {
    useCallback,
    useEffect,
    useState
} from "react";

import {
    getBackgroundSupport
} from "../utilities/backgroundServices";

const useBackgroundServices = () => {
    const [support, setSupport] = useState({
        serviceWorker: false,
        backgroundSync: false,
        backgroundFetch: false,
        periodicSync: false
    });

    const [online, setOnline] = useState(
        navigator.onLine
    );

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const refreshSupport = useCallback(async () => {
        try {
            setSupport(await getBackgroundSupport());
        } catch (error) {
            setMessage({
                severity: "error",
                text: error.message
            });
        }
    }, []);

    useEffect(() => {
        refreshSupport();

        const handleOnline = () => setOnline(true);
        const handleOffline = () => setOnline(false);

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);

        navigator.serviceWorker?.addEventListener(
            "controllerchange",
            refreshSupport
        );

        return () => {
            window.removeEventListener(
                "online",
                handleOnline
            );

            window.removeEventListener(
                "offline",
                handleOffline
            );

            navigator.serviceWorker?.removeEventListener(
                "controllerchange",
                refreshSupport
            );
        };
    }, [refreshSupport]);

    const execute = async (action, successMessage) => {
        try {
            setLoading(true);
            setMessage(null);

            const result = await action();

            if (successMessage) {
                setMessage({
                    severity: "success",
                    text: successMessage
                });
            }

            return result;

        } catch (error) {
            setMessage({
                severity: "error",
                text: error.message
            });

            return null;

        } finally {
            setLoading(false);
        }
    };

    return {
        support,
        online,
        loading,
        message,
        setMessage,
        execute,
        refreshSupport
    };
};

export default useBackgroundServices;