const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const {
    sessionMiddleware,
} = require("./config/session");

const authRoutes = require("./routes/authRoutes");
const cookieRoutes = require("./routes/cookieRoutes");
const demoRoutes = require("./routes/demoRoutes");
const backgroundRoutes = require("./routes/backgroundRoutes");

const app = express();

const PORT = 5000;
const FRONTEND_ORIGIN = "http://localhost:5173";

app.disable("x-powered-by");

app.use(helmet());

const ALLOWED_ORIGINS = new Set([
    "http://localhost:5173",
    "http://localhost:4173"
]);
app.use(
    cors({
        origin: (origin, callback) => {
            callback(
                null,
                !origin || ALLOWED_ORIGINS.has(origin)
            );
        },
        credentials: true,
        methods: ["GET", "POST"],
        allowedHeaders: ["Content-Type"],
    })
);

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// Prevent automatic HTTP caching of API responses.
// Cache Storage is controlled explicitly by our frontend.
app.use("/api", (req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
});

// Basic origin-based CSRF protection for this local demo.
app.use("/api", (req, res, next) => {
    const safeMethods = [
        "GET",
        "HEAD",
        "OPTIONS"
    ];

    if (safeMethods.includes(req.method)) {
        return next();
    }

    const origin = req.get("origin");

    if (!ALLOWED_ORIGINS.has(origin)) {
        return res.status(403).json({
            success: false,
            message: "Request origin is not allowed."
        });
    }

    next();
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Backend is running.",
        timestamp: new Date().toISOString(),
    });
});

// Public demo routes do not require session middleware.
app.use("/api/demo", demoRoutes);

app.use("/api/cookies", cookieRoutes);

app.use(
    "/api/auth",
    sessionMiddleware,
    authRoutes
);

app.use("/api/background", backgroundRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found.",
    });
});

app.use((error, req, res, next) => {
    console.error(error.message);

    if (res.headersSent) {
        return next(error);
    }

    return res.status(
        error.status === 400 ? 400 : 500
    ).json({
        success: false,
        message:
            error.status === 400
                ? "Invalid request."
                : "Internal server error.",
    });
});

app.listen(PORT, "127.0.0.1", () => {
    console.log(
        `Backend running at http://127.0.0.1:${PORT}`
    );
});