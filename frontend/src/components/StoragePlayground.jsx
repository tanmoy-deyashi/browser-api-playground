import { useCallback, useEffect, useState } from "react";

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
    Snackbar,
    Tooltip,
} from "@mui/material";

import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import RefreshIcon from "@mui/icons-material/Refresh";
import StorageIcon from "@mui/icons-material/Storage";

import PageHeader from "./PageHeader.jsx";
import FeatureCard from "./FeatureCard.jsx";

import {
    STORAGE_PREFIX,
    getStorageItems,
    getStorageItem,
    setStorageItem,
    removeStorageItem,
    clearStorageItems,
    getStorageSize,
} from "../utilities/webStorage.js";

export default function StoragePlayground({
    type,
    title,
    description,
}) {
    const [items, setItems] = useState([]);
    const [key, setKey] = useState("");
    const [value, setValue] = useState("");
    const [valueType, setValueType] = useState("string");
    const [search, setSearch] = useState("");
    const [events, setEvents] = useState([]);

    const [message, setMessage] = useState({
        open: false,
        text: "",
        severity: "success",
    });

    const storageName =
        type === "local" ? "localStorage" : "sessionStorage";

    const notify = useCallback((text, severity = "success") => {
        setMessage({
            open: true,
            text,
            severity,
        });
    }, []);

    const refreshItems = useCallback(() => {
        try {
            setItems(getStorageItems(type));
        } catch (error) {
            notify(error.message, "error");
        }
    }, [type, notify]);

    useEffect(() => {
        refreshItems();

        const handleStorage = (event) => {
            try {
                const targetStorage =
                    type === "local"
                        ? window.localStorage
                        : window.sessionStorage;

                if (event.storageArea !== targetStorage) {
                    return;
                }

                if (
                    event.key !== null &&
                    !event.key.startsWith(STORAGE_PREFIX)
                ) {
                    return;
                }

                refreshItems();

                setEvents((previous) => [
                    {
                        key:
                            event.key?.slice(STORAGE_PREFIX.length) ??
                            "All storage",
                        oldValue: event.oldValue,
                        newValue: event.newValue,
                        timestamp: new Date().toLocaleTimeString(),
                    },
                    ...previous,
                ].slice(0, 20));
            } catch (error) {
                notify(error.message, "error");
            }
        };

        window.addEventListener("storage", handleStorage);

        return () => {
            window.removeEventListener("storage", handleStorage);
        };
    }, [type, refreshItems, notify]);

    const resetForm = () => {
        setKey("");
        setValue("");
        setValueType("string");
    };

    const handleSave = (event) => {
        event.preventDefault();

        const normalizedKey = key.trim();

        if (!normalizedKey) {
            notify("Please enter a valid key.", "error");
            return;
        }

        try {
            let finalValue = value;

            if (valueType === "json") {
                finalValue = JSON.stringify(JSON.parse(value));
            }

            const exists =
                getStorageItem(type, normalizedKey) !== null;

            setStorageItem(type, normalizedKey, finalValue);

            refreshItems();
            resetForm();

            notify(
                exists
                    ? "Data updated successfully."
                    : "Data created successfully."
            );
        } catch (error) {
            notify(error.message, "error");
        }
    };

    const handleRead = () => {
        if (!key.trim()) {
            notify("Please enter a key.", "warning");
            return;
        }

        try {
            const storedValue = getStorageItem(type, key.trim());

            if (storedValue === null) {
                notify("Key not found.", "warning");
                return;
            }

            setValue(storedValue);
            setValueType("string");

            notify("Data retrieved successfully.");
        } catch (error) {
            notify(error.message, "error");
        }
    };

    const handleEdit = (item) => {
        setKey(item.key);
        setValue(item.value ?? "");
        setValueType("string");
    };

    const handleDelete = (itemKey) => {
        try {
            removeStorageItem(type, itemKey);
            refreshItems();

            notify(`"${itemKey}" deleted successfully.`);
        } catch (error) {
            notify(error.message, "error");
        }
    };

    const handleClear = () => {
        if (!window.confirm("Clear all playground storage items?")) {
            return;
        }

        try {
            clearStorageItems(type);
            refreshItems();
            resetForm();

            notify("Playground storage cleared.");
        } catch (error) {
            notify(error.message, "error");
        }
    };

    const filteredItems = items.filter((item) =>
        `${item.key} ${item.value ?? ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const storageSize = getStorageSize(items);

    return (
        <>
            <PageHeader
                title={title}
                description={description}
                action={
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={refreshItems}
                    >
                        Refresh
                    </Button>
                }
            />

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(3, minmax(0, 1fr))",
                    },
                    gap: 2,
                    mb: 3,
                }}
            >
                <FeatureCard
                    title="Total Items"
                    value={items.length}
                    icon={StorageIcon}
                    color="primary"
                />

                <FeatureCard
                    title="Estimated Data Size"
                    value={`${storageSize} bytes`}
                    description="UTF-8 key and value size"
                    icon={StorageIcon}
                    color="secondary"
                />

                <FeatureCard
                    title="Persistence"
                    value={
                        type === "local"
                            ? "Persistent"
                            : "Tab Session"
                    }
                    icon={StorageIcon}
                    color="success"
                />
            </Box>

            <Alert severity="info" sx={{ mb: 3 }}>
                {type === "local"
                    ? "Local Storage persists across page reloads and browser sessions."
                    : "Session Storage persists across page reloads but is isolated to a page session."}
            </Alert>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Create / Update Data
                    </Typography>

                    <Box
                        component="form"
                        onSubmit={handleSave}
                    >
                        <Stack spacing={2}>
                            <TextField
                                label="Storage Key"
                                value={key}
                                onChange={(event) =>
                                    setKey(event.target.value)
                                }
                                placeholder="username"
                                required
                                fullWidth
                            />

                            <TextField
                                select
                                label="Value Type"
                                value={valueType}
                                onChange={(event) =>
                                    setValueType(event.target.value)
                                }
                            >
                                <MenuItem value="string">
                                    String
                                </MenuItem>

                                <MenuItem value="json">
                                    JSON
                                </MenuItem>
                            </TextField>

                            <TextField
                                label="Storage Value"
                                value={value}
                                onChange={(event) =>
                                    setValue(event.target.value)
                                }
                                placeholder={
                                    valueType === "json"
                                        ? '{"name":"Developer","active":true}'
                                        : "Enter a value"
                                }
                                multiline
                                minRows={3}
                                fullWidth
                            />

                            <Stack
                                direction={{
                                    xs: "column",
                                    sm: "row",
                                }}
                                spacing={2}
                            >
                                <Button
                                    type="submit"
                                    variant="contained"
                                    startIcon={<SaveIcon />}
                                >
                                    Save Data
                                </Button>

                                <Button
                                    variant="outlined"
                                    onClick={handleRead}
                                >
                                    Read Data
                                </Button>

                                <Button onClick={resetForm}>
                                    Reset Form
                                </Button>
                            </Stack>
                        </Stack>
                    </Box>
                </CardContent>
            </Card>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Stack
                        direction={{
                            xs: "column",
                            sm: "row",
                        }}
                        justifyContent="space-between"
                        alignItems={{
                            xs: "stretch",
                            sm: "center",
                        }}
                        spacing={2}
                        sx={{ mb: 3 }}
                    >
                        <Typography variant="h6">
                            Stored Data
                        </Typography>

                        <Button
                            color="error"
                            variant="outlined"
                            startIcon={<DeleteIcon />}
                            disabled={!items.length}
                            onClick={handleClear}
                        >
                            Clear All
                        </Button>
                    </Stack>

                    <TextField
                        size="small"
                        label="Search storage"
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                        fullWidth
                        sx={{ mb: 2 }}
                    />

                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Key</TableCell>
                                    <TableCell>Value</TableCell>
                                    <TableCell align="right">
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {filteredItems.map((item) => (
                                    <TableRow key={item.key} hover>
                                        <TableCell
                                            sx={{
                                                overflowWrap: "anywhere",
                                            }}
                                        >
                                            {item.key}
                                        </TableCell>

                                        <TableCell
                                            sx={{
                                                maxWidth: 400,
                                                overflowWrap: "anywhere",
                                                whiteSpace: "pre-wrap",
                                            }}
                                        >
                                            {item.value}
                                        </TableCell>

                                        <TableCell align="right">
                                            <Tooltip title="Edit">
                                                <IconButton
                                                    size="small"
                                                    color="primary"
                                                    aria-label="Edit item"
                                                    onClick={() =>
                                                        handleEdit(item)
                                                    }
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title="Delete">
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    aria-label="Delete item"
                                                    onClick={() =>
                                                        handleDelete(item.key)
                                                    }
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}

                                {!filteredItems.length && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={3}
                                            align="center"
                                        >
                                            No data found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Stack
                        direction="row"
                        alignItems="center"
                        spacing={2}
                        sx={{ mb: 2 }}
                    >
                        <Typography variant="h6">
                            Storage Event Monitor
                        </Typography>

                        <Chip
                            label={`${events.length} events`}
                            size="small"
                            color="primary"
                        />
                    </Stack>

                    <Alert severity="info" sx={{ mb: 2 }}>
                        {type === "local"
                            ? "Open this page in another tab and modify storage to observe cross-tab events."
                            : "Session Storage events are limited to other documents sharing the same page session, such as same-origin iframes."}
                    </Alert>

                    {!events.length && (
                        <Typography color="text.secondary">
                            Waiting for storage events...
                        </Typography>
                    )}

                    {events.map((event, index) => (
                        <Box
                            key={`${event.timestamp}-${index}`}
                            sx={{
                                p: 2,
                                mb: 1,
                                border: 1,
                                borderColor: "divider",
                                borderRadius: 2,
                                overflowWrap: "anywhere",
                            }}
                        >
                            <Typography variant="caption">
                                {event.timestamp}
                            </Typography>

                            <Typography variant="body2">
                                Key: {event.key}
                            </Typography>

                            <Typography variant="body2">
                                Old value: {event.oldValue ?? "null"}
                            </Typography>

                            <Typography variant="body2">
                                New value: {event.newValue ?? "null"}
                            </Typography>
                        </Box>
                    ))}

                    <Button
                        onClick={() => setEvents([])}
                        disabled={!events.length}
                    >
                        Clear Events
                    </Button>
                </CardContent>
            </Card>

            <Card variant="outlined">
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Native JavaScript API
                    </Typography>

                    <Box
                        component="pre"
                        sx={{
                            p: 2,
                            bgcolor: "action.hover",
                            borderRadius: 2,
                            overflowX: "auto",
                            fontSize: 13,
                        }}
                    >
{`// Create or update
${storageName}.setItem("username", "Developer");

// Read
${storageName}.getItem("username");

// Delete
${storageName}.removeItem("username");

// Get number of items
${storageName}.length;

// Get key by index
${storageName}.key(0);

// Store an object
${storageName}.setItem(
    "user",
    JSON.stringify({ name: "Developer" })
);

// Retrieve an object
JSON.parse(${storageName}.getItem("user"));

// Clear ALL data for this storage area
${storageName}.clear();`}
                    </Box>
                </CardContent>
            </Card>

            <Snackbar
                open={message.open}
                autoHideDuration={3000}
                onClose={() =>
                    setMessage((previous) => ({
                        ...previous,
                        open: false,
                    }))
                }
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
            >
                <Alert
                    severity={message.severity}
                    variant="filled"
                    onClose={() =>
                        setMessage((previous) => ({
                            ...previous,
                            open: false,
                        }))
                    }
                >
                    {message.text}
                </Alert>
            </Snackbar>
        </>
    );
}