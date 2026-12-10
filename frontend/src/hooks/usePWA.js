import { useContext } from "react";
import { PWAContext } from "../context/pwaContext";

const usePWA = () => {
    const context = useContext(PWAContext);

    if (!context) {
        throw new Error(
            "usePWA must be used within PWAProvider."
        );
    }

    return context;
};

export default usePWA;