import { useEffect, useState, useCallback } from "react";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    MenuItem,
    Stack,
    TextField,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";

import PageHeader from "../../components/PageHeader.jsx";

import {
    CACHE_NAME,
    getCachedEntries,
    executeCachingStrategy,
    deleteCachedResponse,
    clearPlaygroundCache,
} from "../../utilities/cacheStorage.js";

export default function CacheStoragePage() {
    const [url, setUrl] = useState("/api/demo/data");
    const [strategy, setStrategy] = useState("cache-first");
    const [entries, setEntries] = useState([]);
    const [result, setResult] = useState(null);
    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const refreshEntries = useCallback(async () => {
        try {
            setEntries(await getCachedEntries());
        } catch (error) {
            setMessage({
                text: error.message,
                severity: "error",
            });
        }
    }, []);

    useEffect(() => {
        refreshEntries();
    }, [refreshEntries]);

    const handleFetch = async () => {
        setLoading(true);
        setMessage(null);
        setResult(null);

        const start = performance.now();

        try {
            const { source, response } =
                await executeCachingStrategy(url, strategy);

            const data = await response.text();

            setResult({
                source,
                status: response.status,
                duration: (
                    performance.now() - start
                ).toFixed(2),
                data,
            });

            await refreshEntries();
        } catch (error) {
            setMessage({
                text: error.message,
                severity: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (entryUrl) => {
        try {
            await deleteCachedResponse(entryUrl);
            await refreshEntries();
        } catch (error) {
            setMessage({
                text: error.message,
                severity: "error",
            });
        }
    };

    const handleClear = async () => {
        if (!window.confirm("Delete the playground cache?")) {
            return;
        }

        try {
            await clearPlaygroundCache();

            setEntries([]);
            setResult(null);

            setMessage({
                text: "Playground cache deleted.",
                severity: "success",
            });
        } catch (error) {
            setMessage({
                text: error.message,
                severity: "error",
            });
        }
    };

    return (
        <>
            <PageHeader
                title="Cache Storage Playground"
                description="Explore HTTP response caching and offline strategies."
                action={
                    <Button
                        variant="outlined"
                        onClick={refreshEntries}
                    >
                        Refresh
                    </Button>
                }
            />

            {message && (
                <Alert
                    severity={message.severity}
                    sx={{ mb: 3 }}
                    onClose={() => setMessage(null)}
                >
                    {message.text}
                </Alert>
            )}

            <Alert severity="info" sx={{ mb: 3 }}>
                Cache Storage can work without a service worker.
                This module explicitly reads and writes cached responses.
            </Alert>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Request Configuration
                    </Typography>

                    <Stack spacing={2}>
                        <TextField
                            label="Request URL"
                            value={url}
                            onChange={(event) =>
                                setUrl(event.target.value)
                            }
                            helperText="Use /api/demo/data or add a query parameter."
                            fullWidth
                        />

                        <TextField
                            select
                            label="Caching Strategy"
                            value={strategy}
                            onChange={(event) =>
                                setStrategy(event.target.value)
                            }
                        >
                            <MenuItem value="cache-first">
                                Cache First
                            </MenuItem>

                            <MenuItem value="network-first">
                                Network First
                            </MenuItem>

                            <MenuItem value="cache-only">
                                Cache Only
                            </MenuItem>
                        </TextField>

                        <Button
                            variant="contained"
                            onClick={handleFetch}
                            disabled={loading || !url.trim()}
                        >
                            {loading
                                ? "Fetching..."
                                : "Execute Request"}
                        </Button>
                    </Stack>
                </CardContent>
            </Card>

            {result && (
                <Card variant="outlined" sx={{ mb: 3 }}>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Response Details
                        </Typography>

                        <Stack
                            direction="row"
                            spacing={1}
                            sx={{ mb: 2, flexWrap: "wrap" }}
                        >
                            <Chip
                                label={`Source: ${result.source}`}
                                color={
                                    result.source === "Network"
                                        ? "primary"
                                        : "success"
                                }
                            />

                            <Chip
                                label={`Status: ${result.status}`}
                            />

                            <Chip
                                label={`${result.duration} ms`}
                            />
                        </Stack>

                        <Box
                            component="pre"
                            sx={{
                                p: 2,
                                bgcolor: "action.hover",
                                borderRadius: 2,
                                whiteSpace: "pre-wrap",
                                overflowWrap: "anywhere",
                            }}
                        >
                            {result.data}
                        </Box>
                    </CardContent>
                </Card>
            )}

            <Card variant="outlined">
                <CardContent>
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ mb: 2 }}
                    >
                        <Typography variant="h6">
                            Cached Requests ({entries.length})
                        </Typography>

                        <Button
                            color="error"
                            variant="outlined"
                            onClick={handleClear}
                        >
                            Clear Cache
                        </Button>
                    </Stack>

                    <Typography
                        color="text.secondary"
                        variant="body2"
                        sx={{ mb: 2 }}
                    >
                        Cache name: {CACHE_NAME}
                    </Typography>

                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>URL</TableCell>
                                    <TableCell>Method</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Content Type</TableCell>
                                    <TableCell>Action</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {entries.map((entry) => (
                                    <TableRow key={entry.url}>
                                        <TableCell
                                            sx={{
                                                overflowWrap: "anywhere",
                                            }}
                                        >
                                            {entry.url}
                                        </TableCell>

                                        <TableCell>
                                            {entry.method}
                                        </TableCell>

                                        <TableCell>
                                            {entry.status}
                                        </TableCell>

                                        <TableCell>
                                            {entry.contentType}
                                        </TableCell>

                                        <TableCell>
                                            <IconButton
                                                color="error"
                                                aria-label="Delete cache entry"
                                                onClick={() =>
                                                    handleDelete(entry.url)
                                                }
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}

                                {!entries.length && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            align="center"
                                        >
                                            No cached responses.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        </>
    );
}