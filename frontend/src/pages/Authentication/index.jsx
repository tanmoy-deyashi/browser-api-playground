import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import PageHeader from "../../components/PageHeader.jsx";

import {
    login,
    logout,
    getCurrentUser,
    getProtectedData,
} from "../../services/authService.js";

export default function AuthenticationPage() {
    const [user, setUser] = useState(null);

    const [form, setForm] = useState({
        email: "demo@example.com",
        password: "",
    });

    const [checkingSession, setCheckingSession] =
        useState(true);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [protectedData, setProtectedData] = useState(null);

    const notify = (text, severity = "success") => {
        setMessage({ text, severity });
    };

    const handleError = (error) => {
        if (error.response?.status === 401) {
            setUser(null);
            setProtectedData(null);
        }

        notify(
            error.response?.data?.message ||
            error.message,
            "error"
        );
    };

    useEffect(() => {
        let active = true;

        const restoreSession = async () => {
            try {
                const response = await getCurrentUser();

                if (active) {
                    setUser(response.user);
                }
            } catch (error) {
                if (
                    active &&
                    error.response?.status !== 401
                ) {
                    setMessage({
                        text: error.message,
                        severity: "error",
                    });
                }
            } finally {
                if (active) {
                    setCheckingSession(false);
                }
            }
        };

        restoreSession();

        return () => {
            active = false;
        };
    }, []);

    const handleLogin = async (event) => {
        event.preventDefault();

        setLoading(true);

        try {
            const response = await login(form);

            setUser(response.user);

            setForm((previous) => ({
                ...previous,
                password: "",
            }));

            notify("Login successful.");
        } catch (error) {
            handleError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        setLoading(true);

        try {
            await logout();

            setUser(null);
            setProtectedData(null);

            notify("Logged out successfully.");
        } catch (error) {
            handleError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleProtectedRequest = async () => {
        setLoading(true);

        try {
            const response = await getProtectedData();

            setProtectedData(response);

            notify("Protected API accessed successfully.");
        } catch (error) {
            setProtectedData(null);
            handleError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSessionCheck = async () => {
        setLoading(true);

        try {
            const response = await getCurrentUser();

            setUser(response.user);

            notify("Session is valid.");
        } catch (error) {
            handleError(error);
        } finally {
            setLoading(false);
        }
    };

    if (checkingSession) {
        return (
            <Box sx={{ textAlign: "center", py: 8 }}>
                <CircularProgress />
                <Typography sx={{ mt: 2 }}>
                    Checking existing session...
                </Typography>
            </Box>
        );
    }

    return (
        <>
            <PageHeader
                title="Cookie-based Authentication"
                description="Explore server-side sessions, login, protected APIs and logout."
            />

            {message && (
                <Alert
                    severity={message.severity}
                    onClose={() => setMessage(null)}
                    sx={{ mb: 3 }}
                >
                    {message.text}
                </Alert>
            )}

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                    >
                        <Typography variant="h6">
                            Authentication Status
                        </Typography>

                        <Chip
                            label={
                                user
                                    ? "Authenticated"
                                    : "Unauthenticated"
                            }
                            color={
                                user ? "success" : "default"
                            }
                        />
                    </Stack>
                </CardContent>
            </Card>

            {!user ? (
                <Card variant="outlined" sx={{ mb: 3 }}>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Login
                        </Typography>

                        <Alert severity="info" sx={{ mb: 2 }}>
                            Demo email: demo@example.com
                            <br />
                            Demo password: Demo@12345
                        </Alert>

                        <Box
                            component="form"
                            onSubmit={handleLogin}
                        >
                            <Stack spacing={2}>
                                <TextField
                                    label="Email"
                                    type="email"
                                    autoComplete="username"
                                    value={form.email}
                                    onChange={(event) =>
                                        setForm((previous) => ({
                                            ...previous,
                                            email: event.target.value,
                                        }))
                                    }
                                    required
                                    fullWidth
                                />

                                <TextField
                                    label="Password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={form.password}
                                    onChange={(event) =>
                                        setForm((previous) => ({
                                            ...previous,
                                            password: event.target.value,
                                        }))
                                    }
                                    required
                                    fullWidth
                                />

                                <Button
                                    type="submit"
                                    variant="contained"
                                    disabled={loading}
                                >
                                    {loading
                                        ? "Signing in..."
                                        : "Login"}
                                </Button>
                            </Stack>
                        </Box>
                    </CardContent>
                </Card>
            ) : (
                <Card variant="outlined" sx={{ mb: 3 }}>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Current User
                        </Typography>

                        <Typography>
                            Name: {user.name}
                        </Typography>

                        <Typography>
                            Email: {user.email}
                        </Typography>

                        <Typography>
                            Role: {user.role}
                        </Typography>

                        <Button
                            color="error"
                            variant="outlined"
                            onClick={handleLogout}
                            disabled={loading}
                            sx={{ mt: 3 }}
                        >
                            Logout
                        </Button>
                    </CardContent>
                </Card>
            )}

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Session Experiments
                    </Typography>

                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={2}
                    >
                        <Button
                            variant="outlined"
                            disabled={loading}
                            onClick={handleSessionCheck}
                        >
                            Validate Session
                        </Button>

                        <Button
                            variant="contained"
                            disabled={loading}
                            onClick={handleProtectedRequest}
                        >
                            Access Protected API
                        </Button>
                    </Stack>

                    <Alert severity="info" sx={{ mt: 2 }}>
                        Try accessing the protected API before
                        login and after logout to observe
                        the HTTP 401 response.
                    </Alert>
                </CardContent>
            </Card>

            <Card variant="outlined">
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Protected API Response
                    </Typography>

                    <Box
                        component="pre"
                        sx={{
                            p: 2,
                            bgcolor: "action.hover",
                            overflowX: "auto",
                        }}
                    >
                        {protectedData
                            ? JSON.stringify(protectedData, null, 2)
                            : "No protected response available."}
                    </Box>
                </CardContent>
            </Card>
        </>
    );
}