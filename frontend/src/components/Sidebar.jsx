import {
    Drawer,
    Box,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    ListSubheader,
    Toolbar,
    Divider,
    Typography,
} from "@mui/material";

import { NavLink } from "react-router-dom";
import { navigation } from "../config/navigation";

export const DRAWER_WIDTH = 270;

function SidebarContent({ onClose }) {
    return (
        <>
            <Toolbar />

            <Box sx={{ overflowY: "auto", flexGrow: 1, p: 1.5 }}>
                {navigation.map((group) => (
                    <List
                        key={group.title}
                        disablePadding
                        sx={{ mb: 2 }}
                        subheader={
                            <ListSubheader
                                disableSticky
                                sx={{
                                    bgcolor: "transparent",
                                    fontSize: 11,
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    letterSpacing: 1,
                                    lineHeight: "36px",
                                }}
                            >
                                {group.title}
                            </ListSubheader>
                        }
                    >
                        {group.items.map((item) => {
                            const Icon = item.icon;

                            return (
                                <ListItemButton
                                    key={item.path}
                                    component={NavLink}
                                    to={item.path}
                                    end={item.path === "/"}
                                    onClick={onClose}
                                    sx={{
                                        mb: 0.5,
                                        minHeight: 42,

                                        "&.active": {
                                            bgcolor: "action.selected",
                                            color: "primary.main",

                                            "& .MuiListItemIcon-root": {
                                                color: "primary.main",
                                            },

                                            "& .MuiTypography-root": {
                                                fontWeight: 600,
                                            },
                                        },
                                    }}
                                >
                                    <ListItemIcon sx={{ minWidth: 36 }}>
                                        <Icon fontSize="small" />
                                    </ListItemIcon>

                                    <ListItemText
                                        primary={item.name}
                                        slotProps={{
                                            primary: {
                                                fontSize: 13,
                                            },
                                        }}
                                    />
                                </ListItemButton>
                            );
                        })}
                    </List>
                ))}
            </Box>

            <Divider />

            <Box sx={{ p: 2 }}>
                <Typography
                    variant="caption"
                    color="text.secondary"
                >
                    Browser API Playground v1.0.0
                </Typography>
            </Box>
        </>
    );
}

export default function Sidebar({
    mobileOpen,
    desktopOpen,
    onClose,
}) {
    const drawerStyles = {
        "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
        },
    };

    return (
        <Box
            component="nav"
            aria-label="Application navigation"
            sx={{
                width: {
                    md: desktopOpen ? DRAWER_WIDTH : 0,
                },
                flexShrink: { md: 0 },
            }}
        >
            <Drawer
                variant="temporary"
                open={mobileOpen}
                onClose={onClose}
                sx={{
                    display: { xs: "block", md: "none" },
                    ...drawerStyles,
                }}
            >
                <SidebarContent onClose={onClose} />
            </Drawer>

            <Drawer
                variant="persistent"
                open={desktopOpen}
                sx={{
                    display: { xs: "none", md: "block" },
                    ...drawerStyles,
                }}
            >
                <SidebarContent />
            </Drawer>
        </Box>
    );
}