import { useCallback, useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Checkbox,
    Chip,
    FormControlLabel,
    IconButton,
    MenuItem,
    Snackbar,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";

import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import RefreshIcon from "@mui/icons-material/Refresh";
import EditIcon from "@mui/icons-material/Edit";

import PageHeader from "../../components/PageHeader.jsx";

import {
    getCookies,
    getCookie,
    setCookie,
    removeCookie,
    clearCookies,
} from "../../utilities/cookies.js";

const initialForm = {
    name: "",
    value: "",
    expirationType: "session",
    maxAge: "3600",
    sameSite: "Lax",
    secure: false,
};

export default function CookiesPage() {
    const [cookies, setCookies] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [message, setMessage] = useState({
        open: false,
        text: "",
        severity: "success",
    });

    const notify = useCallback((text, severity = "success") => {
        setMessage({
            open: true,
            text,
            severity,
        });
    }, []);

    const refreshCookies = useCallback(() => {
        try {
            setCookies(getCookies());
        } catch (error) {
            notify(error.message, "error");
        }
    }, [notify]);

    useEffect(() => {
        refreshCookies();

        window.addEventListener("focus", refreshCookies);

        return () => {
            window.removeEventListener("focus", refreshCookies);
        };
    }, [refreshCookies]);

    const updateField = (field, value) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSave = (event) => {
        event.preventDefault();

        try {
            setCookie(
                form.name.trim(),
                form.value,
                {
                    maxAge:
                        form.expirationType === "session"
                            ? null
                            : Number(form.maxAge),

                    sameSite: form.sameSite,
                    secure: form.secure,
                }
            );

            refreshCookies();

            notify("Cookie saved successfully.");

            setForm(initialForm);
        } catch (error) {
            notify(error.message, "error");
        }
    };

    const handleRead = () => {
        try {
            const value = getCookie(form.name.trim());

            if (value === null) {
                notify("Cookie not found.", "warning");
                return;
            }

            updateField("value", value);

            notify("Cookie retrieved successfully.");
        } catch (error) {
            notify(error.message, "error");
        }
    };

    const handleDelete = (name) => {
        try {
            removeCookie(name);
            refreshCookies();

            notify("Cookie deleted successfully.");
        } catch (error) {
            notify(error.message, "error");
        }
    };

    const handleClear = () => {
        if (!window.confirm("Delete all playground cookies?")) {
            return;
        }

        try {
            clearCookies();
            refreshCookies();

            notify("Playground cookies cleared.");
        } catch (error) {
            notify(error.message, "error");
        }
    };

    const cookiePreview = [
        `playground_cookie_${encodeURIComponent(form.name || "username")}=${encodeURIComponent(form.value || "")}`,
        "Path=/",
        `SameSite=${form.sameSite}`,
        form.expirationType === "persistent"
            ? `Max-Age=${form.maxAge}`
            : null,
        form.secure ? "Secure" : null,
    ]
        .filter(Boolean)
        .join("; ");

    return (
        <>
            <PageHeader
                title="Cookies Playground"
                description="Explore browser cookies, expiration, security attributes and HTTP behavior."
                action={
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={refreshCookies}
                    >
                        Refresh
                    </Button>
                }
            />

            <Alert severity="warning" sx={{ mb: 3 }}>
                JavaScript-accessible cookies are not HttpOnly.
                Never store passwords or sensitive authentication
                tokens in this playground.
            </Alert>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Stack
                        direction="row"
                        spacing={2}
                        alignItems="center"
                        sx={{ mb: 3 }}
                    >
                        <Typography variant="h6">
                            Cookie Configuration
                        </Typography>

                        <Chip
                            label={
                                navigator.cookieEnabled
                                    ? "Cookies Enabled"
                                    : "Cookies Disabled"
                            }
                            color={
                                navigator.cookieEnabled
                                    ? "success"
                                    : "error"
                            }
                            size="small"
                        />
                    </Stack>

                    <Box
                        component="form"
                        onSubmit={handleSave}
                    >
                        <Stack spacing={2}>
                            <TextField
                                label="Cookie Name"
                                value={form.name}
                                onChange={(event) =>
                                    updateField(
                                        "name",
                                        event.target.value
                                    )
                                }
                                placeholder="username"
                                required
                                fullWidth
                            />

                            <TextField
                                label="Cookie Value"
                                value={form.value}
                                onChange={(event) =>
                                    updateField(
                                        "value",
                                        event.target.value
                                    )
                                }
                                multiline
                                minRows={2}
                                fullWidth
                            />

                            <TextField
                                select
                                label="Expiration Type"
                                value={form.expirationType}
                                onChange={(event) =>
                                    updateField(
                                        "expirationType",
                                        event.target.value
                                    )
                                }
                            >
                                <MenuItem value="session">
                                    Session Cookie
                                </MenuItem>

                                <MenuItem value="persistent">
                                    Persistent Cookie
                                </MenuItem>
                            </TextField>

                            {form.expirationType === "persistent" && (
                                <TextField
                                    label="Max-Age (seconds)"
                                    type="number"
                                    value={form.maxAge}
                                    onChange={(event) =>
                                        updateField(
                                            "maxAge",
                                            event.target.value
                                        )
                                    }
                                    helperText="3600 seconds = 1 hour"
                                    slotProps={{
                                        htmlInput: {
                                            min: 1,
                                            step: 1,
                                        },
                                    }}
                                    required
                                />
                            )}

                            <TextField
                                select
                                label="SameSite"
                                value={form.sameSite}
                                onChange={(event) =>
                                    updateField(
                                        "sameSite",
                                        event.target.value
                                    )
                                }
                            >
                                <MenuItem value="Lax">
                                    Lax
                                </MenuItem>

                                <MenuItem value="Strict">
                                    Strict
                                </MenuItem>

                                <MenuItem value="None">
                                    None
                                </MenuItem>
                            </TextField>

                            <FormControlLabel
                                label="Secure Cookie"
                                control={
                                    <Checkbox
                                        checked={form.secure}
                                        onChange={(event) =>
                                            updateField(
                                                "secure",
                                                event.target.checked
                                            )
                                        }
                                    />
                                }
                            />

                            {form.sameSite === "None" &&
                                !form.secure && (
                                    <Alert severity="error">
                                        SameSite=None requires Secure.
                                    </Alert>
                                )}

                            <TextField
                                label="Cookie Path"
                                value="/"
                                slotProps={{
                                    input: {
                                        readOnly: true,
                                    },
                                }}
                            />

                            <Alert severity="info">
                                HttpOnly cookies must be created
                                through a server-side Set-Cookie
                                response header.
                            </Alert>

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
                                    disabled={
                                        form.sameSite === "None" &&
                                        !form.secure
                                    }
                                >
                                    Save Cookie
                                </Button>

                                <Button
                                    variant="outlined"
                                    onClick={handleRead}
                                >
                                    Read Cookie
                                </Button>

                                <Button
                                    onClick={() =>
                                        setForm(initialForm)
                                    }
                                >
                                    Reset
                                </Button>
                            </Stack>
                        </Stack>
                    </Box>
                </CardContent>
            </Card>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Generated Cookie
                    </Typography>

                    <Box
                        component="pre"
                        sx={{
                            bgcolor: "action.hover",
                            p: 2,
                            borderRadius: 2,
                            whiteSpace: "pre-wrap",
                            overflowWrap: "anywhere",
                            fontSize: 13,
                        }}
                    >
                        {`document.cookie = ${JSON.stringify(cookiePreview)};`}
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
                        spacing={2}
                        sx={{ mb: 3 }}
                    >
                        <Typography variant="h6">
                            Stored Cookies ({cookies.length})
                        </Typography>

                        <Button
                            color="error"
                            variant="outlined"
                            startIcon={<DeleteIcon />}
                            onClick={handleClear}
                            disabled={!cookies.length}
                        >
                            Clear All
                        </Button>
                    </Stack>

                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Name</TableCell>
                                    <TableCell>Value</TableCell>
                                    <TableCell align="right">
                                        Actions
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {cookies.map((cookie) => (
                                    <TableRow key={cookie.name} hover>
                                        <TableCell>
                                            {cookie.name}
                                        </TableCell>

                                        <TableCell
                                            sx={{
                                                maxWidth: 400,
                                                overflowWrap: "anywhere",
                                            }}
                                        >
                                            {cookie.value}
                                        </TableCell>

                                        <TableCell align="right">
                                            <IconButton
                                                size="small"
                                                color="primary"
                                                aria-label="Edit cookie"
                                                onClick={() => {
                                                    setForm({
                                                        ...initialForm,
                                                        name: cookie.name,
                                                        value: cookie.value,
                                                    });

                                                    notify(
                                                        "Reconfigure cookie attributes before saving.",
                                                        "info"
                                                    );
                                                }}
                                            >
                                                <EditIcon />
                                            </IconButton>

                                            <IconButton
                                                size="small"
                                                color="error"
                                                aria-label="Delete cookie"
                                                onClick={() =>
                                                    handleDelete(cookie.name)
                                                }
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}

                                {!cookies.length && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={3}
                                            align="center"
                                        >
                                            No cookies found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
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
{`// Create a session cookie
document.cookie = "username=Developer; Path=/";

// Create a persistent cookie
document.cookie =
    "username=Developer; Max-Age=3600; Path=/";

// Read JavaScript-accessible cookies
console.log(document.cookie);

// Update a cookie
document.cookie =
    "username=Admin; Path=/";

// Delete a cookie
document.cookie =
    "username=; Max-Age=0; Path=/";

// Set security attributes
document.cookie =
    "theme=dark; Secure; SameSite=Lax; Path=/";`}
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