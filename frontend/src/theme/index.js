import { createTheme } from "@mui/material/styles";

export const getAppTheme = (mode = "dark") => {
    const isDark = mode === "dark";

    return createTheme({
        palette: {
            mode,

            primary: {
                main: isDark ? "#60a5fa" : "#2563eb",
            },

            secondary: {
                main: "#8b5cf6",
            },

            background: {
                default: isDark ? "#0f172a" : "#f1f5f9",
                paper: isDark ? "#1e293b" : "#ffffff",
            },

            text: {
                primary: isDark ? "#f8fafc" : "#0f172a",
                secondary: isDark ? "#94a3b8" : "#64748b",
            },

            success: {
                main: "#22c55e",
            },

            error: {
                main: "#ef4444",
            },

            warning: {
                main: "#f59e0b",
            },
        },

        typography: {
            fontFamily: '"Segoe UI", Arial, sans-serif',

            h4: {
                fontWeight: 700,
            },

            h5: {
                fontWeight: 600,
            },

            h6: {
                fontWeight: 600,
            },

            button: {
                textTransform: "none",
                fontWeight: 600,
            },
        },

        shape: {
            borderRadius: 12,
        },

        components: {
            MuiCard: {
                styleOverrides: {
                    root: {
                        backgroundImage: "none",
                        boxShadow: "none",
                    },
                },
            },

            MuiPaper: {
                styleOverrides: {
                    root: {
                        backgroundImage: "none",
                    },
                },
            },

            MuiButton: {
                defaultProps: {
                    disableElevation: true,
                },
            },

            MuiAppBar: {
                styleOverrides: {
                    root: {
                        backgroundImage: "none",
                        boxShadow: "none",
                    },
                },
            },

            MuiListItemButton: {
                styleOverrides: {
                    root: {
                        borderRadius: 8,
                    },
                },
            },
        },
    });
};