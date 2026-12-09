const express = require("express");

const authenticate = require(
    "../middlewares/authenticate"
);

const {
    login,
    getCurrentUser,
    getProtectedData,
    logout,
} = require("../controllers/authController");

const router = express.Router();

router.post("/login", login);

router.get("/me", authenticate, getCurrentUser);

router.get(
    "/protected",
    authenticate,
    getProtectedData
);

router.post("/logout", logout);

module.exports = router;