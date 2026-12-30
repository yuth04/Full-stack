"use strict";

const developerToolsService = require("../services/developerTools.service");

const {
    getObservedApiRoutes,
    getTelemetryPage,
    getTelemetrySummary,
    recordSystemEvent,
} = require("../services/telemetry.service");

const {
    QueryValidationError,
    parseFilters,
} = require("../validators/developerTools.validation");

const sendSuccess = (res, message, data) =>
    res.status(200).json({
        success: true,
        message,
        data,
    });

const sendQueryValidationError = (res, error) =>
    res.status(400).json({
        success: false,
        message: error.message,
    });

const handleQuery = (req, res) => {
    try {
        return {
            filters: parseFilters(req.query),
        };
    } catch (error) {
        if (error instanceof QueryValidationError) {
            return {
                response: sendQueryValidationError(res, error),
            };
        }

        throw error;
    }
};

// GET /overview
const getOverview = async (_req, res) => {
    const health = await developerToolsService.getServiceHealth();

    return sendSuccess(
        res,
        "Developer overview retrieved successfully.",
        {
            health,
            telemetry: getTelemetrySummary(),
            monitoring: {
                source: "in-memory API request events",
                persistentLogsAvailable: false,
                backgroundJobsConfigured: false,
            },
        },
    );
};

// GET /health
const getHealth = async (_req, res) =>
    sendSuccess(
        res,
        "System health retrieved successfully.",
        await developerToolsService.getServiceHealth(),
    );

// GET /logs
const getLogs = (req, res) => {
    const result = handleQuery(req, res);

    if (result.response) return result.response;

    const { filters } = result;

    if (
        filters.search &&
        !req.permissions?.includes("system.logs.search")
    ) {
        return res.status(403).json({
            success: false,
            message: "Searching system logs is not permitted.",
        });
    }

    return sendSuccess(
        res,
        "System request logs retrieved successfully.",
        {
            ...getTelemetryPage(filters),
            source: "in-memory API request events",
            persistentLogsAvailable: false,
        },
    );
};

// GET /api-monitor
const getApiMonitor = (req, res) => {
    const result = handleQuery(req, res);

    if (result.response) return result.response;

    return sendSuccess(
        res,
        "API activity retrieved successfully.",
        {
            ...getTelemetryPage({
                ...result.filters,
                kind: "api",
            }),
            summary: getTelemetrySummary(),
            observedRoutes: getObservedApiRoutes(),
        },
    );
};

// GET /api-errors
const getApiErrors = (req, res) => {
    const result = handleQuery(req, res);

    if (result.response) return result.response;

    return sendSuccess(
        res,
        "Failed API requests retrieved successfully.",
        {
            ...getTelemetryPage({
                ...result.filters,
                kind: "api",
                minimumStatus: 400,
            }),
        },
    );
};

// GET /database
const getDatabase = async (_req, res) =>
    sendSuccess(
        res,
        "Database status retrieved successfully.",
        await developerToolsService.getDatabaseMonitor(),
    );

// GET /database/health
const getDatabaseHealthStatus = async (_req, res) =>
    sendSuccess(
        res,
        "Database health retrieved successfully.",
        await developerToolsService.getDatabaseHealth(),
    );

// GET /cache
const getCache = (_req, res) =>
    sendSuccess(
        res,
        "Cache status retrieved successfully.",
        developerToolsService.getCacheStatus(),
    );

// POST /cache/clear
const clearCache = async (_req, res) => {
    try {
        const result =
            await developerToolsService.clearApplicationCache();

        recordSystemEvent("cache.clear");

        return sendSuccess(
            res,
            "Approved application caches cleared.",
            result,
        );
    } catch (error) {
        if (error.message === "CACHE_UNAVAILABLE") {
            return res.status(503).json({
                success: false,
                message:
                    "Redis is unavailable; application caches were not cleared.",
            });
        }

        if (error.message === "CACHE_SCAN_UNAVAILABLE") {
            return res.status(503).json({
                success: false,
                message: "Redis cache scanning is unavailable.",
            });
        }

        console.error(
            "Developer cache clear failed:",
            error.name,
        );

        return res.status(503).json({
            success: false,
            message: "Application caches could not be cleared.",
        });
    }
};

// GET /config
const getConfig = (_req, res) =>
    sendSuccess(
        res,
        "Safe application configuration retrieved successfully.",
        developerToolsService.getApplicationConfig(),
    );

// GET /integrations
const getIntegrations = (_req, res) =>
    sendSuccess(
        res,
        "Integration status retrieved successfully.",
        developerToolsService.getIntegrationStatus(),
    );

module.exports = {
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
};