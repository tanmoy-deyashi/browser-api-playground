import { useEffect, useState } from "react";

import {
    Alert,
    Button,
    Card,
    CardContent,
    Chip,
    LinearProgress,
    MenuItem,
    Stack,
    TextField,
    Typography
} from "@mui/material";

import PageHeader from "../../components/PageHeader";

import useBackgroundServices
    from "../../hooks/useBackgroundServices";

import {
    startBackgroundDownload,
    getDownloads,
    abortDownload,
    saveDownloadedFile,
    deleteDownloadedFile
} from "../../utilities/backgroundServices";

const formatMB = (bytes = 0) => {
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

const BackgroundFetchPage = () => {
    const {
        support,
        online,
        loading,
        message,
        setMessage,
        execute
    } = useBackgroundServices();

    const [size, setSize] = useState(5);
    const [downloads, setDownloads] = useState([]);

    const refresh = async () => {
        setDownloads(await getDownloads());
    };

    useEffect(() => {
        const load = () => {
            refresh().catch(console.error);
        };

        load();

        const timer = setInterval(load, 1000);

        return () => clearInterval(timer);
    }, []);

    const handleDownload = () => {
        execute(async () => {
            await startBackgroundDownload(size);
            await refresh();
        }, "Background download started.");
    };

    const handleAbort = (id) => {
        execute(async () => {
            await abortDownload(id);
            await refresh();
        }, "Cancellation requested.");
    };

    const handleDelete = (record) => {
        if (!window.confirm("Delete downloaded file?")) {
            return;
        }

        execute(async () => {
            await deleteDownloadedFile(record);
            await refresh();
        }, "Download removed.");
    };

    return (
        <Stack spacing={3}>
            <PageHeader
                title="Background Fetch"
                description="Explore browser-managed downloads, progress tracking and persistent file storage."
            />

            {!support.backgroundFetch && (
                <Alert severity="warning">
                    Background Fetch is unavailable in
                    this browser or Service Worker registration.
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

            <Card>
                <CardContent>
                    <Stack spacing={2}>
                        <Typography variant="h6">
                            Download Configuration
                        </Typography>

                        <TextField
                            select
                            label="File Size"
                            value={size}
                            onChange={(event) => {
                                setSize(Number(event.target.value));
                            }}
                        >
                            {[1, 5, 10, 20].map((value) => (
                                <MenuItem
                                    key={value}
                                    value={value}
                                >
                                    {value} MB
                                </MenuItem>
                            ))}
                        </TextField>

                        <Button
                            variant="contained"
                            disabled={
                                loading ||
                                !online ||
                                !support.backgroundFetch
                            }
                            onClick={handleDownload}
                        >
                            Start Background Download
                        </Button>
                    </Stack>
                </CardContent>
            </Card>

            {downloads.map((record) => {
                const progress = record.downloadTotal
                    ? Math.min(
                        100,
                        Math.round(
                            record.downloaded /
                            record.downloadTotal * 100
                        )
                    )
                    : 0;

                const active = [
                    "starting",
                    "downloading"
                ].includes(record.status);

                return (
                    <Card key={record.id}>
                        <CardContent>
                            <Stack spacing={2}>
                                <Stack
                                    direction="row"
                                    justifyContent="space-between"
                                    alignItems="center"
                                >
                                    <Typography variant="h6">
                                        {record.filename}
                                    </Typography>

                                    <Chip
                                        label={record.status}
                                        color={
                                            record.status === "completed"
                                                ? "success"
                                                : record.status === "failed"
                                                    ? "error"
                                                    : "default"
                                        }
                                    />
                                </Stack>

                                <LinearProgress
                                    variant="determinate"
                                    value={progress}
                                />

                                <Typography variant="body2">
                                    {formatMB(record.downloaded)}
                                    {" / "}
                                    {formatMB(record.downloadTotal)}
                                    {" — "}
                                    {progress}%
                                </Typography>

                                {(record.error ||
                                    record.failureReason) && (
                                    <Alert severity="error">
                                        {record.error ||
                                            record.failureReason}
                                    </Alert>
                                )}

                                <Stack direction="row" spacing={2}>
                                    {active && (
                                        <Button
                                            color="error"
                                            disabled={loading}
                                            onClick={() => {
                                                handleAbort(record.id);
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                    )}

                                    {record.status === "completed" && (
                                        <Button
                                            variant="contained"
                                            disabled={loading}
                                            onClick={() => execute(
                                                () => saveDownloadedFile(record)
                                            )}
                                        >
                                            Save File
                                        </Button>
                                    )}

                                    {!active && (
                                        <Button
                                            color="error"
                                            disabled={loading}
                                            onClick={() => {
                                                handleDelete(record);
                                            }}
                                        >
                                            Delete
                                        </Button>
                                    )}
                                </Stack>
                            </Stack>
                        </CardContent>
                    </Card>
                );
            })}

            {downloads.length === 0 && (
                <Alert severity="info">
                    No downloads available.
                </Alert>
            )}
        </Stack>
    );
};

export default BackgroundFetchPage;