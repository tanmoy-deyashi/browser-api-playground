import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    Grid,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableRow,
    Typography
} from "@mui/material";

import RefreshOutlinedIcon
    from "@mui/icons-material/RefreshOutlined";

import PageHeader from "../../components/PageHeader";
import PWAInstallButton from "../../components/PWAInstallButton";
import usePWA from "../../hooks/usePWA";

const ManifestPage = () => {
    const {
        supported,
        online,
        displayMode,
        canInstall,
        isStandalone
    } = usePWA();

    const [manifest, setManifest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadManifest = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "/manifest.json",
                { cache: "no-store" }
            );

            if (!response.ok) {
                throw new Error(
                    "Unable to load application manifest."
                );
            }

            setManifest(await response.json());
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadManifest();
    }, []);

    const statuses = [
        {
            label: "Secure Context",
            value: window.isSecureContext
                ? "Yes"
                : "No",
            color: window.isSecureContext
                ? "success"
                : "error"
        },
        {
            label: "Service Worker",
            value: supported
                ? "Supported"
                : "Unsupported",
            color: supported
                ? "success"
                : "error"
        },
        {
            label: "Network",
            value: online ? "Online" : "Offline",
            color: online ? "success" : "warning"
        },
        {
            label: "Display Mode",
            value: displayMode,
            color: "primary"
        },
        {
            label: "Installation Prompt",
            value: canInstall
                ? "Available"
                : "Unavailable",
            color: canInstall
                ? "success"
                : "default"
        },
        {
            label: "Standalone Mode",
            value: isStandalone ? "Yes" : "No",
            color: isStandalone
                ? "success"
                : "default"
        }
    ];

    return (
        <Stack spacing={3}>
            <PageHeader
                title="Web App Manifest"
                description="Explore PWA metadata, installation, application icons and display modes."
            />

            <Alert severity="info">
                A Web App Manifest describes how your web
                application appears and behaves when installed.
            </Alert>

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
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        flexWrap="wrap"
                        gap={2}
                    >
                        <Typography variant="h6">
                            Application Installation
                        </Typography>

                        <PWAInstallButton />
                    </Stack>

                    <Divider sx={{ my: 2 }} />

                    <Typography color="text.secondary">
                        {isStandalone
                            ? "The application is running in standalone mode."
                            : canInstall
                                ? "The browser installation prompt is available."
                                : "Use the browser installation menu if available."}
                    </Typography>
                </CardContent>
            </Card>

            {error && (
                <Alert severity="error">
                    {error}
                </Alert>
            )}

            {loading ? (
                <Box textAlign="center" p={4}>
                    <CircularProgress />
                </Box>
            ) : manifest && (
                <>
                    <Card>
                        <CardContent>
                            <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="center"
                            >
                                <Typography variant="h6">
                                    Manifest Properties
                                </Typography>

                                <Button
                                    startIcon={
                                        <RefreshOutlinedIcon />
                                    }
                                    onClick={loadManifest}
                                >
                                    Refresh
                                </Button>
                            </Stack>

                            <Table>
                                <TableBody>
                                    {[
                                        "id",
                                        "name",
                                        "short_name",
                                        "description",
                                        "start_url",
                                        "scope",
                                        "display",
                                        "orientation",
                                        "theme_color",
                                        "background_color",
                                        "lang"
                                    ].map((key) => (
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
                                                {String(
                                                    manifest[key] ??
                                                    "Not configured"
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent>
                            <Typography
                                variant="h6"
                                gutterBottom
                            >
                                Application Icons
                            </Typography>

                            <Grid container spacing={3}>
                                {manifest.icons?.map(
                                    (icon) => (
                                        <Grid
                                            key={icon.src}
                                            size={{
                                                xs: 12,
                                                sm: 6
                                            }}
                                        >
                                            <Stack
                                                alignItems="center"
                                                spacing={1}
                                            >
                                                <Box
                                                    component="img"
                                                    src={icon.src}
                                                    alt={
                                                        icon.sizes
                                                    }
                                                    sx={{
                                                        width: 128,
                                                        height: 128,
                                                        borderRadius: 3
                                                    }}
                                                />

                                                <Typography>
                                                    {icon.sizes}
                                                </Typography>

                                                <Chip
                                                    size="small"
                                                    label={
                                                        icon.purpose ||
                                                        "any"
                                                    }
                                                />
                                            </Stack>
                                        </Grid>
                                    )
                                )}
                            </Grid>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent>
                            <Typography
                                variant="h6"
                                gutterBottom
                            >
                                Raw Manifest JSON
                            </Typography>

                            <Box
                                component="pre"
                                sx={{
                                    p: 2,
                                    overflow: "auto",
                                    borderRadius: 2,
                                    bgcolor: "action.hover",
                                    fontSize: 13
                                }}
                            >
                                {JSON.stringify(
                                    manifest,
                                    null,
                                    4
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                </>
            )}
        </Stack>
    );
};

export default ManifestPage;