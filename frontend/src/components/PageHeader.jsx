import { Box, Typography } from "@mui/material";

export default function PageHeader({
    title,
    description,
    action,
}) {
    return (
        <Box
            sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
                flexDirection: { xs: "column", sm: "row" },
                gap: 2,
                mb: 4,
            }}
        >
            <Box>
                <Typography
                    component="h1"
                    variant="h4"
                    gutterBottom
                >
                    {title}
                </Typography>

                {description && (
                    <Typography color="text.secondary">
                        {description}
                    </Typography>
                )}
            </Box>

            {action && <Box>{action}</Box>}
        </Box>
    );
}