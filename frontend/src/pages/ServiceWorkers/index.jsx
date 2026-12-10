import {
    useCallback,
    useEffect,
    useState
} from "react";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    Grid,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography
} from "@mui/material";

import PageHeader from "../../components/PageHeader";
import usePWA from "../../hooks/usePWA";

import {
    registerServiceWorker,
    unregisterServiceWorker,
    updateServiceWorker,
    activateWaitingWorker,
    getServiceWorkerVersion,
    getPWACaches,
    clearPWACaches
} from "../../utilities/serviceWorker";

const ServiceWorkersPage = () => {
    const {
        supported,
        online,
        registration,
        workerState,
        updateAvailable,
        refreshRegistration
    } = usePWA();

    const [cacheList, setCacheList] = useState([]);
    const [workerInfo, setWorkerInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const refresh = useCallback(async () => {
        await refreshRegistration();

        const cacheData = await getPWACaches();

        setCacheList(cacheData);

        try {
            const info =
                await getServiceWorkerVersion();

            setWorkerInfo(info);
        } catch {
            setWorkerInfo(null);
        }
    }, [refreshRegistration]);

    useEffect(() => {
        refresh().catch((error) => {
            setMessage({
                severity: "error",
                text: error.message
            });
        });
    }, [refresh, workerState]);

    const execute = async (action, successMessage) => {
        try {
            setLoading(true);
            setMessage(null);

            await action();
            await refresh();

            setMessage({
                severity: "success",
                text: successMessage
            });
        } catch (error) {
            setMessage({
                severity: "error",
                text: error.message
            });
        } finally {
            setLoading(false);
        }
    };

    const handleUnregister = () => {
        execute(async () => {
            const removed =
                await unregisterServiceWorker();

            if (!removed) {
                throw new Error(
                    "No registration was removed."
                );
            }
        }, "Registration removed. Close or reload controlled pages to release the worker.");
    };

    const handleClearCaches = () => {
        const confirmed = window.confirm(
            "Delete all PWA caches?"
        );

        if (!confirmed) return;

        execute(
            clearPWACaches,
            "PWA caches cleared successfully."
        );
    };

    const totalEntries = cacheList.reduce(
        (total, cache) => total + cache.count,
        0
    );

    const statuses = [
        {
            label: "Browser Support",
            value: supported
                ? "Supported"
                : "Unsupported",
            color: supported ? "success" : "error"
        },
        {
            label: "Network Status",
            value: online ? "Online" : "Offline",
            color: online ? "success" : "warning"
        },
        {
            label: "Worker State",
            value: workerState,
            color: workerState === "activated"
                ? "success"
                : "default"
        },
        {
            label: "Page Controlled",
            value: navigator.serviceWorker?.controller
                ? "Yes"
                : "No",
            color: navigator.serviceWorker?.controller
                ? "success"
                : "default"
        },
        {
            label: "PWA Caches",
            value: cacheList.length,
            color: "primary"
        },
        {
            label: "Cached Resources",
            value: totalEntries,
            color: "secondary"
        }
    ];

    return (
        <Stack spacing={3}>
            <PageHeader
                title="Service Workers"
                description="Explore Service Worker registration, lifecycle, caching, updates and offline functionality."
            />

            <Alert severity="info">
                Service Workers run independently of the
                application page and can intercept eligible
                network requests.
            </Alert>

            {!supported && (
                <Alert severity="error">
                    Service Workers are unavailable in
                    this browser or context.
                </Alert>
            )}

            {message && (
                <Alert
                    severity={message.severity}
                    onClose={() => setMessage(null)}
                >
                    {message.text}
                </Alert>
            )}

            {updateAvailable && (
                <Alert
                    severity="warning"
                    action={
                        <Button
                            color="inherit"
                            disabled={loading}
                            onClick={() => execute(
                                async () => {
                                    const activated =
                                        await activateWaitingWorker();

                                    if (!activated) {
                                        throw new Error(
                                            "No waiting worker found."
                                        );
                                    }
                                },
                                "Activation requested."
                            )}
                        >
                            Update Now
                        </Button>
                    }
                >
                    A new Service Worker is waiting.
                    Save any unsaved work before updating.
                </Alert>
            )}

            <Grid container spacing={2}>
                {statuses.map((item) => (
                    <Grid
                        key={item.label}
                        size={{ xs: 12, sm: 6, md: 4 }}
                    >
                        <Card>
                            <CardContent>
                                <Typography
                                    color="text.secondary"
                                    gutterBottom
                                >
                                    {item.label}
                                </Typography>

                                <Chip
                                    label={item.value}
                                    color={item.color}
                                />
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Card>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Service Worker Controls
                    </Typography>

                    <Stack
                        direction="row"
                        flexWrap="wrap"
                        gap={2}
                        mt={2}
                    >
                        <Button
                            variant="contained"
                            disabled={
                                loading ||
                                !supported ||
                                Boolean(registration)
                            }
                            onClick={() => execute(
                                registerServiceWorker,
                                "Service Worker registration requested."
                            )}
                        >
                            Register
                        </Button>

                        <Button
                            variant="outlined"
                            disabled={
                                loading || !registration
                            }
                            onClick={() => execute(
                                updateServiceWorker,
                                "Update check completed."
                            )}
                        >
                            Check for Updates
                        </Button>

                        <Button
                            variant="outlined"
                            color="warning"
                            disabled={
                                loading ||
                                !updateAvailable
                            }
                            onClick={() => execute(
                                activateWaitingWorker,
                                "Activation requested."
                            )}
                        >
                            Skip Waiting
                        </Button>

                        <Button
                            variant="outlined"
                            color="error"
                            disabled={
                                loading || !registration
                            }
                            onClick={handleUnregister}
                        >
                            Unregister
                        </Button>

                        <Button
                            disabled={loading}
                            onClick={() => execute(
                                refresh,
                                "Status refreshed."
                            )}
                        >
                            Refresh
                        </Button>
                    </Stack>

                    <Divider sx={{ my: 3 }} />

                    <Typography variant="h6">
                        Registration Information
                    </Typography>

                    <Table>
                        <TableBody>
                            {Object.entries({
                                Scope:
                                    registration?.scope ||
                                    "Not registered",

                                "Script URL":
                                    registration?.active?.scriptURL ||
                                    registration?.installing?.scriptURL ||
                                    "Unavailable",

                                "Installing State":
                                    registration?.installing?.state ||
                                    "None",

                                "Waiting State":
                                    registration?.waiting?.state ||
                                    "None",

                                "Active State":
                                    registration?.active?.state ||
                                    "None",

                                Version:
                                    workerInfo?.version ||
                                    "Unavailable",

                                "Update Available":
                                    updateAvailable
                                        ? "Yes"
                                        : "No"
                            }).map(([key, value]) => (
                                <TableRow key={key}>
                                    <TableCell>
                                        {key}
                                    </TableCell>

                                    <TableCell
                                        sx={{
                                            overflowWrap:
                                                "anywhere"
                                        }}
                                    >
                                        {value}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        gap={2}
                    >
                        <Typography variant="h6">
                            PWA Cache Storage
                        </Typography>

                        <Button
                            color="error"
                            variant="outlined"
                            disabled={
                                loading ||
                                cacheList.length === 0
                            }
                            onClick={handleClearCaches}
                        >
                            Clear PWA Caches
                        </Button>
                    </Stack>

                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>
                                    Cache Name
                                </TableCell>

                                <TableCell align="right">
                                    Resources
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {cacheList.map((cache) => (
                                <TableRow key={cache.name}>
                                    <TableCell>
                                        {cache.name}
                                    </TableCell>

                                    <TableCell align="right">
                                        {cache.count}
                                    </TableCell>
                                </TableRow>
                            ))}

                            {cacheList.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={2}>
                                        No PWA caches found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    {cacheList.map((cache) => (
                        <Box key={cache.name} mt={3}>
                            <Typography
                                variant="subtitle2"
                                gutterBottom
                            >
                                {cache.name}
                            </Typography>

                            {cache.entries.map((url) => (
                                <Typography
                                    key={url}
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{
                                        overflowWrap:
                                            "anywhere",
                                        py: 0.5
                                    }}
                                >
                                    {url}
                                </Typography>
                            ))}
                        </Box>
                    ))}

                    <Alert severity="warning" sx={{ mt: 2 }}>
                        Clearing PWA caches may remove
                        offline functionality until the
                        resources are cached again.
                    </Alert>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Native JavaScript Example
                    </Typography>

                    <Box
                        component="pre"
                        sx={{
                            bgcolor: "action.hover",
                            p: 2,
                            borderRadius: 2,
                            overflow: "auto"
                        }}
                    >
{`if ("serviceWorker" in navigator) {
    const registration =
        await navigator.serviceWorker.register(
            "/service-worker.js"
        );

    console.log(registration.scope);
    console.log(registration.active);
    console.log(registration.waiting);
    console.log(registration.installing);
}`}
                    </Box>
                </CardContent>
            </Card>
        </Stack>
    );
};

export default ServiceWorkersPage;