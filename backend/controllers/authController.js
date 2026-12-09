const {
    scryptSync,
    timingSafeEqual,
    randomBytes,
} = require("node:crypto");

const {
    SESSION_COOKIE_NAME,
    cookieOptions,
} = require("../config/session");

const salt = randomBytes(16);

const demoUser = {
    id: 1,
    name: "Demo Developer",
    email: "demo@example.com",
    role: "user",
    passwordHash: scryptSync(
        "Demo@12345",
        salt,
        64
    ),
};

const login = (req, res, next) => {
    const { email, password } = req.body || {};

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        email.length > 254 ||
        password.length > 128
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid login payload.",
        });
    }

    const suppliedHash = scryptSync(
        password,
        salt,
        64
    );

    const validPassword = timingSafeEqual(
        suppliedHash,
        demoUser.passwordHash
    );

    if (
        email.trim().toLowerCase() !== demoUser.email ||
        !validPassword
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password.",
        });
    }

    // Regenerate the session ID after authentication.
    req.session.regenerate((error) => {
        if (error) return next(error);

        req.session.user = {
            id: demoUser.id,
            name: demoUser.name,
            email: demoUser.email,
            role: demoUser.role,
        };

        req.session.save((saveError) => {
            if (saveError) return next(saveError);

            return res.json({
                success: true,
                message: "Login successful.",
                user: req.session.user,
            });
        });
    });
};

const getCurrentUser = (req, res) => {
    return res.json({
        success: true,
        user: req.user,
    });
};

const getProtectedData = (req, res) => {
    return res.json({
        success: true,
        message: "You accessed a protected API.",
        user: req.user,
        timestamp: new Date().toISOString(),
    });
};

const logout = (req, res, next) => {
    req.session.destroy((error) => {
        if (error) return next(error);

        res.clearCookie(
            SESSION_COOKIE_NAME,
            cookieOptions
        );

        return res.json({
            success: true,
            message: "Logout successful.",
        });
    });
};

module.exports = {
    login,
    getCurrentUser,
    getProtectedData,
    logout,
};