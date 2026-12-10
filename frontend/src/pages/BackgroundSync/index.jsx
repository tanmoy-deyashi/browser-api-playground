import { useEffect, useState } from "react";

import {
    Alert,
    Button,
    Card,
    CardContent,
    Chip,
    Grid,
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
    queueSubmission,
    getQueue,
    syncNow,
    getSyncTags
} from "../../utilities/backgroundServices";

const BackgroundSyncPage = () => {
    const {
        support,
        online,
        loading,
        message,
        setMessage,
        execute
    } = useBackgroundServices();

    const [records, setRecords] = useState([]);
    const [tags, setTags] = useState([]);

    const [form, setForm] = useState({
        title: "",
        description: ""
    });

    const refresh = async () => {
        setRecords(await getQueue());

        try {
            setTags(await getSyncTags());
        } catch {
            setTags([]);
        }
    };

    useEffect(() => {
        const load = () => {
            refresh().catch(console.error);
        };

        load();

        const timer = setInterval(load, 2000);

        return () => clearInterval(timer);
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();

        await execute(async () => {
            const result = await queueSubmission(form);

            setForm({
                title: "",
                description: ""
            });

            await refresh();

            setMessage({
                severity: result.scheduled
                    ? "success"
                    : "info",

                text: result.scheduled
                    ? "Submission queued and sync registered."
                    : "Submission saved locally. Use Sync Now when online."
            });
        });
    };

    const handleSync = () => {
        execute(async () => {
            try {
                await syncNow();
            } finally {
                await refresh();
            }
        }, "Synchronization completed.");
    };

    const stats = [
        {
            title: "Pending",
            value: records.filter(
                (r) => r.status === "pending"
            ).length
        },
        {
            title: "Synced",
            value: records.filter(
                (r) => r.status === "synced"
            ).length
        },
        {
            title: "Failed",
            value: records.filter(
                (r) => r.status === "failed"
            ).length
        }
    ];

    return (
        <Stack spacing={3}>
            <PageHeader
                title="Background Sync"
                description="Queue offline submissions and synchronize them with the backend."
            />

            <Stack direction="row" spacing={1}>
                <Chip
                    label={online ? "Online" : "Offline"}
                    color={online ? "success" : "warning"}
                />

                <Chip
                    label={
                        support.backgroundSync
                            ? "Native Sync Supported"
                            : "Native Sync Unavailable"
                    }
                />
            </Stack>

            {!support.backgroundSync && (
                <Alert severity="info">
                    Native Background Sync is unavailable.
                    You can still queue records and synchronize
                    them manually using the Service Worker.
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

            <Grid container spacing={2}>
                {stats.map((item) => (
                    <Grid
                        key={item.title}
                        size={{ xs: 12, sm: 4 }}
                    >
                        <Card>
                            <CardContent>
                                <Typography color="text.secondary">
                                    {item.title}
                                </Typography>

                                <Typography variant="h4">
                                    {item.value}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Card>
                <CardContent>
                    <Stack
                        component="form"
                        spacing={2}
                        onSubmit={handleSubmit}
                    >
                        <Typography variant="h6">
                            Create Submission
                        </Typography>

                        <TextField
                            label="Title"
                            required
                            value={form.title}
                            slotProps={{
                                htmlInput: { maxLength: 200 }
                            }}
                            onChange={(event) => {
                                setForm({
                                    ...form,
                                    title: event.target.value
                                });
                            }}
                        />

                        <TextField
                            label="Description"
                            multiline
                            rows={3}
                            value={form.description}
                            slotProps={{
                                htmlInput: { maxLength: 2000 }
                            }}
                            onChange={(event) => {
                                setForm({
                                    ...form,
                                    description: event.target.value
                                });
                            }}
                        />

                        <Stack direction="row" spacing={2}>
                            <Button
                                type="submit"
                                variant="contained"
                                disabled={
                                    loading || !form.title.trim()
                                }
                            >
                                Add to Queue
                            </Button>

                            <Button
                                variant="outlined"
                                disabled={
                                    loading ||
                                    !online ||
                                    !support.serviceWorker
                                }
                                onClick={handleSync}
                            >
                                Sync Now
                            </Button>
                        </Stack>
                    </Stack>
                </CardContent>
            </Card>

            <Card>
                <CardContent>
                    <Typography variant="h6">
                        Registered Sync Tags
                    </Typography>

                    <Typography color="text.secondary">
                        {tags.join(", ") || "No pending tags"}
                    </Typography>
                </CardContent>
            </Card>

            <Card sx={{ overflow: "auto" }}>
                <CardContent>
                    <Typography variant="h6">
                        Synchronization Queue
                    </Typography>

                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Title</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Attempts</TableCell>
                                <TableCell>Error</TableCell>
                                <TableCell>Created At</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {records.map((record) => (
                                <TableRow key={record.id}>
                                    <TableCell>
                                        {record.title}
                                    </TableCell>

                                    <TableCell>
                                        <Chip
                                            size="small"
                                            label={record.status}
                                            color={
                                                record.status === "synced"
                                                    ? "success"
                                                    : record.status === "failed"
                                                        ? "error"
                                                        : "warning"
                                            }
                                        />
                                    </TableCell>

                                    <TableCell>
                                        {record.attempts}
                                    </TableCell>

                                    <TableCell>
                                        {record.error || "-"}
                                    </TableCell>

                                    <TableCell>
                                        {new Date(
                                            record.createdAt
                                        ).toLocaleString()}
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

export default BackgroundSyncPage;