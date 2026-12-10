import { useEffect, useState } from "react";

import {
    Alert,
    Button,
    Card,
    CardContent,
    Chip,
    MenuItem,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography
} from "@mui/material";

import PageHeader from "../../components/PageHeader";

import useBackgroundServices
    from "../../hooks/useBackgroundServices";

import {
    PERIODIC_TAG,
    registerPeriodicSync,
    unregisterPeriodicSync,
    getPeriodicTags,
    getPeriodicPermission,
    refreshCatalogNow,
    getCachedCatalog,
    getSyncLogs,
    clearSyncLogs
} from "../../utilities/backgroundServices";

const PeriodicSyncPage = () => {
    const {
        support,
        online,
        loading,
        message,
        setMessage,
        execute
    } = useBackgroundServices();

    const [hours, setHours] = useState(12);
    const [permission, setPermission] = useState("unknown");
    const [tags, setTags] = useState([]);
    const [catalog, setCatalog] = useState(null);
    const [logs, setLogs] = useState([]);

    const registered = tags.includes(PERIODIC_TAG);

    const refresh = async () => {
        const [data, history, permissionState] =
            await Promise.all([
                getCachedCatalog(),
                getSyncLogs(),
                getPeriodicPermission()
            ]);

        setCatalog(data);
        setLogs(history);
        setPermission(permissionState);

        try {
            setTags(await getPeriodicTags());
        } catch {
            setTags([]);
        }
    };

    useEffect(() => {
        const load = () => {
            refresh().catch(console.error);
        };

        load();

        const timer = setInterval(load, 5000);

        return () => clearInterval(timer);
    }, []);

    const handleRegister = () => {
        execute(async () => {
            await registerPeriodicSync(hours);
            await refresh();
        }, "Periodic synchronization registered.");
    };

    const handleUnregister = () => {
        execute(async () => {
            await unregisterPeriodicSync();
            await refresh();
        }, "Periodic synchronization unregistered.");
    };

    const handleRefresh = () => {
        execute(async () => {
            try {
                await refreshCatalogNow();
            } finally {
                await refresh();
            }
        }, "Catalog refreshed successfully.");
    };

    return (
        <Stack spacing={3}>
            <PageHeader
                title="Periodic Background Sync"
                description="Explore browser-scheduled catalog refresh and offline data availability."
            />

            <Alert severity="info">
                The browser determines the actual execution
                time. The configured interval is a minimum
                requested interval, not a guaranteed schedule.
            </Alert>

            {!support.periodicSync && (
                <Alert severity="warning">
                    Native Periodic Background Sync is unavailable.
                    Manual catalog refresh remains available.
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

            <Stack direction="row" flexWrap="wrap" gap={1}>
                <Chip label={`Permission: ${permission}`} />

                <Chip
                    label={
                        registered
                            ? "Registered"
                            : "Not Registered"
                    }
                    color={registered ? "success" : "default"}
                />
            </Stack>

            <Card>
                <CardContent>
                    <Stack spacing={2}>
                        <Typography variant="h6">
                            Synchronization Settings
                        </Typography>

                        <TextField
                            select
                            label="Minimum Interval"
                            value={hours}
                            onChange={(event) => {
                                setHours(Number(event.target.value));
                            }}
                        >
                            {[1, 6, 12, 24].map((value) => (
                                <MenuItem
                                    key={value}
                                    value={value}
                                >
                                    {value} hour(s)
                                </MenuItem>
                            ))}
                        </TextField>

                        <Stack
                            direction="row"
                            flexWrap="wrap"
                            gap={2}
                        >
                            <Button
                                variant="contained"
                                disabled={
                                    loading ||
                                    !support.periodicSync ||
                                    permission === "denied"
                                }
                                onClick={handleRegister}
                            >
                                Register / Update
                            </Button>

                            <Button
                                color="error"
                                disabled={loading || !registered}
                                onClick={handleUnregister}
                            >
                                Unregister
                            </Button>

                            <Button
                                variant="outlined"
                                disabled={
                                    loading ||
                                    !online ||
                                    !support.serviceWorker
                                }
                                onClick={handleRefresh}
                            >
                                Refresh Now
                            </Button>
                        </Stack>
                    </Stack>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <Typography variant="h6">
                        Cached Product Catalog
                    </Typography>

                    <Typography color="text.secondary">
                        Last updated: {
                            catalog?.updatedAt
                                ? new Date(
                                    catalog.updatedAt
                                ).toLocaleString()
                                : "Never"
                        }
                    </Typography>

                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Product</TableCell>
                                <TableCell>Price</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {catalog?.products?.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell>
                                        {product.name}
                                    </TableCell>

                                    <TableCell>
                                        {product.price}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card sx={{ overflow: "auto" }}>
                <CardContent>
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                    >
                        <Typography variant="h6">
                            Synchronization History
                        </Typography>

                        <Button
                            color="error"
                            disabled={loading}
                            onClick={() => execute(
                                async () => {
                                    await clearSyncLogs();
                                    await refresh();
                                },
                                "History cleared."
                            )}
                        >
                            Clear Logs
                        </Button>
                    </Stack>

                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Source</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Products</TableCell>
                                <TableCell>Time</TableCell>
                                <TableCell>Error</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {logs.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell>
                                        {log.source}
                                    </TableCell>

                                    <TableCell>
                                        <Chip
                                            size="small"
                                            label={log.status}
                                            color={
                                                log.status === "success"
                                                    ? "success"
                                                    : "error"
                                            }
                                        />
                                    </TableCell>

                                    <TableCell>
                                        {log.productCount ?? "-"}
                                    </TableCell>

                                    <TableCell>
                                        {new Date(
                                            log.startedAt
                                        ).toLocaleString()}
                                    </TableCell>

                                    <TableCell>
                                        {log.error || "-"}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </Stack>
    );
};

export default PeriodicSyncPage;