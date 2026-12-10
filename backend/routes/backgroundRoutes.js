const express = require("express");

const {
    syncData,
    getSyncedData,
    downloadFile,
    getCatalog
} = require("../controllers/backgroundController");

const router = express.Router();

router.post("/sync", syncData);

router.get("/synced-data", getSyncedData);

router.get("/download", downloadFile);

router.get("/catalog", getCatalog);

module.exports = router;