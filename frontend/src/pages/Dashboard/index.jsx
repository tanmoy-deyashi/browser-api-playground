import { useEffect, useState } from "react";

import {
    Box,
    Card,
    CardContent,
    Typography,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    LinearProgress,
} from "@mui/material";

import WifiIcon from "@mui/icons-material/Wifi";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";
import StorageOutlined from "@mui/icons-material/StorageOutlined";
import MemoryOutlined from "@mui/icons-material/MemoryOutlined";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlined from "@mui/icons-material/CancelOutlined";

import PageHeader from "../../components/PageHeader";
import FeatureCard from "../../components/FeatureCard";

import useNetworkStatus from "../../hooks/useNetworkStatus";
import useBrowserSupport from "../../hooks/useBrowserSupport";

export default function Dashboard() {
    const isOnline = useNetworkStatus();
    const browserSupport = useBrowserSupport();

    const [workerStatus, setWorkerStatus] = useState("Checking");
    const [storage, setStorage] = useState(null);

    const supportedCount = browserSupport.filter(
        (item) => item.supported
    ).length;

    const totalCount = browserSupport.length;

    const supportPercentage = totalCount
        ? Math.round((supportedCount / totalCount) * 100)
        : 0;

    useEffect(() => {
        let active = true;

        const checkServiceWorker = async () => {
            if (!("serviceWorker" in navigator)) {
                if (active) setWorkerStatus("Unavailable");
                return;
            }

            try {
                const registration =
                    await navigator.serviceWorker.getRegistration();

                if (active) {
                    setWorkerStatus(
                        registration
                            ? "Registered"
                            : "Not registered"
                    );
                }
            } catch {
                if (active) setWorkerStatus("Unavailable");
            }
        };

        const checkStorage = async () => {
            if (!navigator.storage?.estimate) return;

            try {
                const estimate = await navigator.storage.estimate();

                if (active) {
                    setStorage({
                        usage: estimate.usage ?? 0,
                        quota: estimate.quota ?? 0,
                    });
                }
            } catch (error) {
                console.warn("Unable to estimate storage:", error);
            }
        };

        checkServiceWorker();
        checkStorage();

        return () => {
            active = false;
        };
    }, []);

    const formatMB = (bytes) =>
        `${(bytes / 1024 / 1024).toFixed(2)} MB`;

    return (
        <>
            <PageHeader
                title="Dashboard"
                description="Explore, learn and experiment with modern browser APIs."
            />

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, minmax(0, 1fr))",
                        xl: "repeat(4, minmax(0, 1fr))",
                    },
                    gap: 3,
                    mb: 4,
                }}
            >
                <FeatureCard
                    title="Network Status"
                    value={isOnline ? "Online" : "Offline"}
                    description="Browser-reported network connectivity"
                    icon={isOnline ? WifiIcon : WifiOffIcon}
                    color={isOnline ? "success" : "error"}
                />

                <FeatureCard
                    title="Secure Context"
                    value={
                        window.isSecureContext
                            ? "Enabled"
                            : "Disabled"
                    }
                    description="Required by many modern browser APIs"
                    icon={ShieldOutlined}
                    color={
                        window.isSecureContext
                            ? "primary"
                            : "warning"
                    }
                />

                <FeatureCard
                    title="Storage Usage"
                    value={
                        storage
                            ? formatMB(storage.usage)
                            : "Unavailable"
                    }
                    description={
                        storage
                            ? `Estimated quota: ${formatMB(storage.quota)}`
                            : "Browser storage estimation"
                    }
                    icon={StorageOutlined}
                    color="secondary"
                />

                <FeatureCard
                    title="Service Worker"
                    value={workerStatus}
                    description="Application service worker registration"
                    icon={MemoryOutlined}
                    color={
                        workerStatus === "Registered"
                            ? "success"
                            : "warning"
                    }
                />
            </Box>

            <Card variant="outlined" sx={{ mb: 4 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Browser API Compatibility
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 3 }}
                    >
                        {supportedCount} of {totalCount} checked
                        capabilities are detected in your browser.
                    </Typography>

                    <Box sx={{ mb: 3 }}>
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                mb: 1,
                            }}
                        >
                            <Typography variant="body2">
                                Detected capabilities
                            </Typography>

                            <Typography variant="body2">
                                {supportPercentage}%
                            </Typography>
                        </Box>

                        <LinearProgress
                            variant="determinate"
                            value={supportPercentage}
                            sx={{
                                height: 8,
                                borderRadius: 4,
                            }}
                        />
                    </Box>

                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>
                                        Browser API
                                    </TableCell>

                                    <TableCell align="right">
                                        Status
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {browserSupport.map((item) => (
                                    <TableRow
                                        key={item.name}
                                        hover
                                    >
                                        <TableCell>
                                            {item.name}
                                        </TableCell>

                                        <TableCell align="right">
                                            <Chip
                                                size="small"
                                                variant="outlined"
                                                color={
                                                    item.supported
                                                        ? "success"
                                                        : "default"
                                                }
                                                icon={
                                                    item.supported
                                                        ? <CheckCircleOutline />
                                                        : <CancelOutlined />
                                                }
                                                label={
                                                    item.supported
                                                        ? "Detected"
                                                        : "Not detected"
                                                }
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>

            <Card variant="outlined">
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Browser Information
                    </Typography>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ overflowWrap: "anywhere" }}
                    >
                        {navigator.userAgent}
                    </Typography>

                    <Typography variant="body2" sx={{ mt: 2 }}>
                        Language: {navigator.language}
                    </Typography>

                    <Typography variant="body2" sx={{ mt: 1 }}>
                        Origin: {window.location.origin}
                    </Typography>
                </CardContent>
            </Card>
        </>
    );
}