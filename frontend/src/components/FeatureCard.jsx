import {
    Card,
    CardContent,
    Box,
    Typography,
} from "@mui/material";

import { alpha } from "@mui/material/styles";

export default function FeatureCard({
    title,
    value,
    description,
    icon: Icon,
    color = "primary",
}) {
    return (
        <Card variant="outlined" sx={{ height: "100%" }}>
            <CardContent>
                <Box
                    sx={(theme) => ({
                        width: 46,
                        height: 46,
                        borderRadius: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: alpha(
                            theme.palette[color].main,
                            0.12
                        ),
                        color: `${color}.main`,
                        mb: 2,
                    })}
                >
                    {Icon && <Icon />}
                </Box>

                <Typography
                    variant="body2"
                    color="text.secondary"
                >
                    {title}
                </Typography>

                <Typography variant="h5" sx={{ my: 1 }}>
                    {value}
                </Typography>

                {description && (
                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        {description}
                    </Typography>
                )}
            </CardContent>
        </Card>
    );
}