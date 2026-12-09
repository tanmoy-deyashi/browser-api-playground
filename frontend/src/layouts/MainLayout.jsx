import { useState } from "react";

import {
    Box,
    Toolbar,
    useMediaQuery,
    useTheme,
} from "@mui/material";

import { Outlet } from "react-router-dom";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

export default function MainLayout() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [desktopOpen, setDesktopOpen] = useState(true);

    const theme = useTheme();

    const isDesktop = useMediaQuery(
        theme.breakpoints.up("md")
    );

    const handleMenuClick = () => {
        if (isDesktop) {
            setDesktopOpen((previous) => !previous);
        } else {
            setMobileOpen((previous) => !previous);
        }
    };

    const handleMobileClose = () => {
        setMobileOpen(false);
    };

    return (
        <Box
            sx={{
                display: "flex",
                minHeight: "100vh",
            }}
        >
            <Header onMenuClick={handleMenuClick} />

            <Sidebar
                mobileOpen={mobileOpen}
                desktopOpen={desktopOpen}
                onClose={handleMobileClose}
            />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    minHeight: "100vh",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <Toolbar />

                <Box
                    sx={{
                        flexGrow: 1,
                        p: { xs: 2, sm: 3, lg: 4 },
                    }}
                >
                    <Outlet />
                </Box>

                <Footer />
            </Box>
        </Box>
    );
}