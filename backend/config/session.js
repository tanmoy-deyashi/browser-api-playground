const session = require("express-session");
const { randomBytes } = require("node:crypto");

const isProduction =
    process.env.NODE_ENV === "production";

if (isProduction) {
    throw new Error(
        "Configure a production session store and persistent session secret before deployment."
    );
}

const SESSION_COOKIE_NAME = "playground.sid";

const cookieOptions = {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
};

const sessionMiddleware = session({
    name: SESSION_COOKIE_NAME,

    secret:
        process.env.SESSION_SECRET ||
        randomBytes(32).toString("hex"),

    resave: false,

    saveUninitialized: false,

    cookie: {
        ...cookieOptions,
        maxAge: 30 * 60 * 1000,
    },
});

module.exports = {
    sessionMiddleware,
    SESSION_COOKIE_NAME,
    cookieOptions,
};