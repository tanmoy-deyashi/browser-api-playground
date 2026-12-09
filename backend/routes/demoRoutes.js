const express = require("express");
const { randomUUID } = require("node:crypto");

const router = express.Router();

router.get("/data", (req, res) => {
    return res.json({
        success: true,
        message: "Public cache demonstration response.",
        requestId: randomUUID(),
        timestamp: new Date().toISOString(),
        products: [
            {
                id: 1,
                name: "Laptop",
                price: 50000,
            },
            {
                id: 2,
                name: "Keyboard",
                price: 1500,
            },
            {
                id: 3,
                name: "Monitor",
                price: 12000,
            },
        ],
    });
});

module.exports = router;