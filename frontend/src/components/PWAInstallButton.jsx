import { useState } from "react";

import {
    Button,
    Snackbar,
    Alert
} from "@mui/material";

import InstallDesktopOutlinedIcon
    from "@mui/icons-material/InstallDesktopOutlined";

import usePWA from "../hooks/usePWA";

const PWAInstallButton = () => {
    const {
        canInstall,
        isStandalone,
        install
    } = usePWA();

    const [message, setMessage] = useState("");

    const handleInstall = async () => {
        try {
            const result = await install();

            if (result.outcome === "accepted") {
                setMessage(
                    "Installation request accepted."
                );
            } else {
                setMessage(
                    "Installation was not completed."
                );
            }
        } catch (error) {
            setMessage(error.message);
        }
    };

    if (isStandalone || !canInstall) {
        return null;
    }

    return (
        <>
            <Button
                variant="outlined"
                color="inherit"
                startIcon={<InstallDesktopOutlinedIcon />}
                onClick={handleInstall}
            >
                Install App
            </Button>

            <Snackbar
                open={Boolean(message)}
                autoHideDuration={4000}
                onClose={() => setMessage("")}
            >
                <Alert
                    severity="info"
                    onClose={() => setMessage("")}
                >
                    {message}
                </Alert>
            </Snackbar>
        </>
    );
};

export default PWAInstallButton;