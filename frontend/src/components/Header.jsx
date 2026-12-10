import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Box,
    Chip,
    Tooltip,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import WifiIcon from "@mui/icons-material/Wifi";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import CodeIcon from "@mui/icons-material/Code";
import PWAInstallButton from "./PWAInstallButton";

import useThemeMode from "../hooks/useThemeMode";
import useNetworkStatus from "../hooks/useNetworkStatus";

export default function Header({ onMenuClick }) {
    const { mode, toggleTheme } = useThemeMode();
    const isOnline = useNetworkStatus();

    return (
        <AppBar
            position="fixed"
            color="inherit"
            sx={{
                zIndex: (theme) => theme.zIndex.drawer + 1,
                borderBottom: 1,
                borderColor: "divider",
            }}
        >
            <Toolbar sx={{ gap: 2 }}>
                <IconButton
                    edge="start"
                    onClick={onMenuClick}
                    aria-label="Toggle navigation"
                >
                    <MenuIcon />
                </IconButton>

                <CodeIcon
                    color="primary"
                    sx={{ display: { xs: "none", sm: "block" } }}
                />

                <Typography
                    variant="h6"
                    noWrap
                    sx={{
                        fontSize: { xs: 14, sm: 18 },
                    }}
                >
                    Browser API Playground
                </Typography>

                <Box sx={{ flexGrow: 1 }} />

                <Chip
                    icon={isOnline ? <WifiIcon /> : <WifiOffIcon />}
                    label={isOnline ? "Online" : "Offline"}
                    color={isOnline ? "success" : "error"}
                    variant="outlined"
                    size="small"
                    sx={{
                        display: { xs: "none", sm: "flex" },
                    }}
                />

                <Tooltip
                    title={
                        mode === "dark"
                            ? "Switch to light mode"
                            : "Switch to dark mode"
                    }
                >
                    <IconButton
                        onClick={toggleTheme}
                        aria-label="Toggle color theme"
                    >
                        {mode === "dark" ? (
                            <LightModeIcon />
                        ) : (
                            <DarkModeIcon />
                        )}
                    </IconButton>
                </Tooltip>
            </Toolbar>
        </AppBar>
    );
}