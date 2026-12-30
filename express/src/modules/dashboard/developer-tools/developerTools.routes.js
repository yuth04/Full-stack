"use strict";

const express = require("express");
const router = express.Router();

const authorizePermission = require("../../../middleware/authorizePermission");
const developerToolsController = require("./controllers/developerTools.controller");
const authenticate = require("../../../middleware/authMiddleware");
router.use(authenticate);
router.get(
    "/overview",
    authorizePermission("dashboard.view_system"),
    developerToolsController.getOverview,
);

router.get(
    "/health",
    authorizePermission("system.health.view"),
    developerToolsController.getHealth,
);

router.get(
    "/logs",
    authorizePermission("system.logs.view"),
    developerToolsController.getLogs,
);

router.get(
    "/api-monitor",
    authorizePermission("system.api.monitor"),
    developerToolsController.getApiMonitor,
);

router.get(
    "/api-errors",
    authorizePermission("system.api.errors.view"),
    developerToolsController.getApiErrors,
);

router.get(
    "/database",
    authorizePermission("system.database.monitor"),
    developerToolsController.getDatabase,
);

router.get(
    "/database/health",
    authorizePermission("system.database.health.view"),
    developerToolsController.getDatabaseHealthStatus,
);

router.get(
    "/cache",
    authorizePermission("system.cache.view"),
    developerToolsController.getCache,
);

router.post(
    "/cache/clear",
    authorizePermission("system.cache.clear"),
    developerToolsController.clearCache,
);

router.get(
    "/config",
    authorizePermission("system.config.view"),
    developerToolsController.getConfig,
);

router.get(
    "/integrations",
    authorizePermission("system.integrations.view"),
    developerToolsController.getIntegrations,
);

module.exports = router;