import { Box, Typography } from "@mui/material";

export default function Footer() {
    return (
        <Box
            component="footer"
            sx={{
                py: 2,
                px: 3,
                borderTop: 1,
                borderColor: "divider",
                textAlign: "center",
            }}
        >
            <Typography
                variant="caption"
                color="text.secondary"
            >
                Browser API Playground © {new Date().getFullYear()}
                {" · "}Built for learning modern browser APIs.
            </Typography>
        </Box>
    );
}