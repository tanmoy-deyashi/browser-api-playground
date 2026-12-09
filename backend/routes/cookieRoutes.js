const express = require("express");
const { randomUUID } = require("node:crypto");

const router = express.Router();

const COOKIE_NAME = "playground_http_only";

const cookieOptions = {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
};

router.post("/set", (req, res) => {
    res.cookie(
        COOKIE_NAME,
        randomUUID(),
        {
            ...cookieOptions,
            maxAge: 5 * 60 * 1000,
        }
    );

    return res.json({
        success: true,
        message: "HttpOnly cookie created.",
        cookieName: COOKIE_NAME,
        maxAgeSeconds: 300,
    });
});

router.get("/check", (req, res) => {
    return res.json({
        success: true,
        cookieReceived: Boolean(
            req.cookies[COOKIE_NAME]
        ),
        cookieName: COOKIE_NAME,
    });
});

router.post("/clear", (req, res) => {
    res.clearCookie(
        COOKIE_NAME,
        cookieOptions
    );

    return res.json({
        success: true,
        message: "HttpOnly cookie removed.",
    });
});

module.exports = router;