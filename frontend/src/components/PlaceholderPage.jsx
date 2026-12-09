import {
    Card,
    CardContent,
    Box,
    Typography,
    Chip,
} from "@mui/material";

import ConstructionOutlined from "@mui/icons-material/ConstructionOutlined";

import PageHeader from "./PageHeader";

export default function PlaceholderPage({
    title,
    description,
    icon: Icon = ConstructionOutlined,
}) {
    return (
        <>
            <PageHeader
                title={title}
                description={description}
            />

            <Card variant="outlined">
                <CardContent>
                    <Box
                        sx={{
                            py: 8,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            textAlign: "center",
                            gap: 2,
                        }}
                    >
                        <Icon
                            color="primary"
                            sx={{ fontSize: 64 }}
                        />

                        <Typography variant="h5">
                            {title}
                        </Typography>

                        <Chip
                            label="Coming Soon"
                            color="warning"
                            variant="outlined"
                        />

                        <Typography
                            color="text.secondary"
                            sx={{ maxWidth: 500 }}
                        >
                            This module will include practical
                            demonstrations, native JavaScript APIs,
                            React integration, browser compatibility,
                            security considerations and real-world
                            use cases.
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        </>
    );
}