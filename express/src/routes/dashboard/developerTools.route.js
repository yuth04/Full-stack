"use strict";

const express = require("express");
const authorizePermission = require("../../middleware/authorizePermission");
const {
    clearCache,
    getApiErrors,
    getApiMonitor,
    getCache,
    getConfig,
    getDatabase,
    getDatabaseHealthStatus,
    getHealth,
    getIntegrations,
    getLogs,
    getOverview,
} = require("../../controllers/dashboard/developerToolsController");

const router = express.Router();

router.get("/overview", authorizePermission("dashboard.view_system"), getOverview);
router.get("/health", authorizePermission("system.health.view"), getHealth);
router.get("/logs", authorizePermission("system.logs.view"), getLogs);
router.get("/api-monitor", authorizePermission("system.api.monitor"), getApiMonitor);
router.get("/api-errors", authorizePermission("system.api.errors.view"), getApiErrors);
router.get("/database", authorizePermission("system.database.monitor"), getDatabase);
router.get(
    "/database/health",
    authorizePermission("system.database.health.view"),
    getDatabaseHealthStatus,
);
router.get("/cache", authorizePermission("system.cache.view"), getCache);
router.post("/cache/clear", authorizePermission("system.cache.clear"), clearCache);
router.get("/config", authorizePermission("system.config.view"), getConfig);
router.get(
    "/integrations",
    authorizePermission("system.integrations.view"),
    getIntegrations,
);

module.exports = router;
