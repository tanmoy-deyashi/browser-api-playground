const { randomUUID } = require("node:crypto");

// Temporary in-memory storage.
// We will migrate this to MySQL later.
const submissions = new Map();

const syncData = (req, res) => {
    const { id, title, description } = req.body || {};

    if (
        typeof id !== "string" ||
        !/^[a-f0-9-]{36}$/i.test(id) ||
        typeof title !== "string" ||
        !title.trim() ||
        title.length > 200 ||
        typeof description !== "string" ||
        description.length > 2000
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid request payload."
        });
    }

    // Idempotency: prevent duplicate submissions
    // when the Service Worker retries a request.
    if (submissions.has(id)) {
        return res.json({
            success: true,
            duplicate: true,
            data: submissions.get(id)
        });
    }

    if (submissions.size >= 1000) {
        return res.status(503).json({
            success: false,
            message: "Demo storage limit reached."
        });
    }

    const record = {
        id,
        title: title.trim(),
        description: description.trim(),
        syncedAt: new Date().toISOString()
    };

    submissions.set(id, record);

    return res.status(201).json({
        success: true,
        message: "Data synchronized successfully.",
        data: record
    });
};

const getSyncedData = (req, res) => {
    return res.json({
        success: true,
        total: submissions.size,
        data: Array.from(submissions.values())
    });
};

const downloadFile = (req, res) => {
    const sizeMB = Number(req.query.size ?? 5);

    const allowedSizes = [1, 5, 10, 20];

    if (!allowedSizes.includes(sizeMB)) {
        return res.status(400).json({
            success: false,
            message: "Invalid download size."
        });
    }

    const totalBytes = sizeMB * 1024 * 1024;
    const chunkSize = 64 * 1024;

    let sentBytes = 0;
    let timer;

    const chunk = Buffer.alloc(chunkSize, "A");

    res.setHeader(
        "Content-Type",
        "application/octet-stream"
    );

    res.setHeader(
        "Content-Disposition",
        `attachment; filename="demo-${sizeMB}mb.bin"`
    );

    res.setHeader("Content-Length", totalBytes);
    res.setHeader("Cache-Control", "no-store");

    const cleanup = () => {
        clearTimeout(timer);
        res.removeListener("drain", scheduleNext);
    };

    function scheduleNext() {
        if (res.destroyed) return;

        timer = setTimeout(sendChunk, 100);
    }

    function sendChunk() {
        if (res.destroyed) {
            cleanup();
            return;
        }

        const remaining = totalBytes - sentBytes;

        if (remaining <= 0) {
            cleanup();
            res.end();
            return;
        }

        const bytesToSend = Math.min(
            remaining,
            chunkSize
        );

        const canContinue = res.write(
            chunk.subarray(0, bytesToSend)
        );

        sentBytes += bytesToSend;

        if (canContinue) {
            scheduleNext();
        } else {
            res.once("drain", scheduleNext);
        }
    }

    res.on("close", cleanup);
    res.on("error", cleanup);

    sendChunk();
};

const getCatalog = (req, res) => {
    return res.json({
        success: true,
        requestId: randomUUID(),
        updatedAt: new Date().toISOString(),
        products: [
            {
                id: 1,
                name: "Laptop",
                price: 50000
            },
            {
                id: 2,
                name: "Keyboard",
                price: 1500
            },
            {
                id: 3,
                name: "Monitor",
                price: 12000
            },
            {
                id: 4,
                name: "Mouse",
                price: 800
            }
        ]
    });
};

module.exports = {
    syncData,
    getSyncedData,
    downloadFile,
    getCatalog
};