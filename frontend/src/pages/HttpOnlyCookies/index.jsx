import { useState } from "react";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Stack,
    Typography,
} from "@mui/material";

import PageHeader from "../../components/PageHeader.jsx";
import api from "../../services/api.js";

const COOKIE_NAME = "playground_http_only";

export default function HttpOnlyCookiesPage() {
    const [result, setResult] = useState(null);
    const [serverReceived, setServerReceived] = useState(null);
    const [clientVisible, setClientVisible] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const checkJavaScriptAccess = () => {
        const visible = document.cookie
            .split(";")
            .some((cookie) =>
                cookie.trim().startsWith(`${COOKIE_NAME}=`)
            );

        setClientVisible(visible);
    };

    const checkServerAccess = async () => {
        const response = await api.get("/cookies/check");

        setServerReceived(
            response.data.cookieReceived
        );

        return response.data;
    };

    const execute = async (operation) => {
        setLoading(true);
        setError("");

        try {
            let response;

            switch (operation) {
                case "set":
                    response = await api.post("/cookies/set");
                    setResult(response.data);
                    break;

                case "clear":
                    response = await api.post("/cookies/clear");
                    setResult(response.data);
                    break;

                case "check":
                    break;

                default:
                    throw new Error("Invalid operation.");
            }

            const status = await checkServerAccess();

            if (operation === "check") {
                setResult(status);
            }

            checkJavaScriptAccess();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.message
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <PageHeader
                title="HttpOnly Cookies Playground"
                description="Compare JavaScript cookie access with server-side cookie access."
            />

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            <Alert severity="info" sx={{ mb: 3 }}>
                The backend creates a random HttpOnly cookie
                with a five-minute lifetime.
            </Alert>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Cookie Operations
                    </Typography>

                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={2}
                    >
                        <Button
                            variant="contained"
                            disabled={loading}
                            onClick={() => execute("set")}
                        >
                            Create HttpOnly Cookie
                        </Button>

                        <Button
                            variant="outlined"
                            disabled={loading}
                            onClick={() => execute("check")}
                        >
                            Check Cookie
                        </Button>

                        <Button
                            color="error"
                            variant="outlined"
                            disabled={loading}
                            onClick={() => execute("clear")}
                        >
                            Clear Cookie
                        </Button>
                    </Stack>
                </CardContent>
            </Card>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Access Comparison
                    </Typography>

                    <Stack spacing={2}>
                        <Box>
                            <Typography gutterBottom>
                                JavaScript Access
                            </Typography>

                            <Chip
                                label={
                                    clientVisible === null
                                        ? "Not checked"
                                        : clientVisible
                                            ? "Visible"
                                            : "Not visible"
                                }
                                color={
                                    clientVisible
                                        ? "warning"
                                        : "default"
                                }
                            />
                        </Box>

                        <Box>
                            <Typography gutterBottom>
                                Server Received Cookie
                            </Typography>

                            <Chip
                                label={
                                    serverReceived === null
                                        ? "Not checked"
                                        : serverReceived
                                            ? "Received"
                                            : "Not received"
                                }
                                color={
                                    serverReceived
                                        ? "success"
                                        : "default"
                                }
                            />
                        </Box>
                    </Stack>
                </CardContent>
            </Card>

            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Server Response
                    </Typography>

                    <Box
                        component="pre"
                        sx={{
                            p: 2,
                            bgcolor: "action.hover",
                            overflowX: "auto",
                        }}
                    >
                        {result
                            ? JSON.stringify(result, null, 2)
                            : "No response yet."}
                    </Box>
                </CardContent>
            </Card>

            <Card variant="outlined">
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Express Implementation
                    </Typography>

                    <Box
                        component="pre"
                        sx={{
                            p: 2,
                            bgcolor: "action.hover",
                            overflowX: "auto",
                        }}
                    >
                    {`res.cookie("playground_http_only", value, {
                        httpOnly: true,
                        secure: false,
                        sameSite: "lax",
                        maxAge: 5 * 60 * 1000,
                        path: "/"
                    });`}
                    </Box>
                </CardContent>
            </Card>
        </>
    );
}