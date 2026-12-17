"use strict";

const {
    clearApplicationCache,
    getApplicationConfig,
    getCacheStatus,
    getDatabaseHealth,
    getDatabaseMonitor,
    getIntegrationStatus,
    getServiceHealth,
} = require("../../services/developer/developerToolsService");
const {
    getObservedApiRoutes,
    getTelemetryPage,
    getTelemetrySummary,
    recordSystemEvent,
} = require("../../services/developer/telemetry");

const VALID_SEVERITIES = new Set(["info", "warning", "error", "critical"]);

class QueryValidationError extends Error {}

const getOptionalString = (value, name) => {
    if (value === undefined) return "";
    if (typeof value !== "string") {
        throw new QueryValidationError(`${name} must be a single string.`);
    }
    return value.trim();
};

const parsePositiveInteger = (value, fallback, max, name) => {
    if (value === undefined) return fallback;
    if (
        typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value) ||
        !Number.isSafeInteger(Number(value)) ||
        Number(value) > max
    ) {
        throw new QueryValidationError(`${name} is invalid.`);
    }
    return Number(value);
};

const parseDateBound = (value, name, endOfDay = false) => {
    if (value === undefined) return undefined;
    if (typeof value !== "string" || value.length > 40) {
        throw new QueryValidationError(`${name} is invalid.`);
    }

    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
    const dateValue = isDateOnly
        ? `${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`
        : value;
    const timestamp = Date.parse(dateValue);
    if (
        !Number.isFinite(timestamp) ||
        (isDateOnly && new Date(timestamp).toISOString().slice(0, 10) !== value)
    ) {
        throw new QueryValidationError(`${name} is invalid.`);
    }
    return timestamp;
};

const parseFilters = (query) => {
    const search = getOptionalString(query.search, "search");
    if (search.length > 100) {
        throw new QueryValidationError("search must be 100 characters or fewer.");
    }

    const severity = getOptionalString(query.severity, "severity");
    if (severity && !VALID_SEVERITIES.has(severity)) {
        throw new QueryValidationError("severity is invalid.");
    }

    const from = parseDateBound(query.from, "from");
    const to = parseDateBound(query.to, "to", true);
    if (from && to && from > to) {
        throw new QueryValidationError("from must be earlier than to.");
    }

    return {
        search,
        severity: severity || undefined,
        from,
        to,
        page: parsePositiveInteger(query.page, 1, 100000, "page"),
        limit: parsePositiveInteger(query.limit, 25, 100, "limit"),
    };
};

const sendQueryValidationError = (res, error) =>
    res.status(400).json({
        success: false,
        message: error.message,
    });

const sendSuccess = (res, message, data) =>
    res.status(200).json({ success: true, message, data });

const getOverview = async (_req, res) => {
    const health = await getServiceHealth();
    return sendSuccess(res, "Developer overview retrieved successfully.", {
        health,
        telemetry: getTelemetrySummary(),
        monitoring: {
            source: "in-memory API request events",
            persistentLogsAvailable: false,
            backgroundJobsConfigured: false,
        },
    });
};

const getHealth = async (_req, res) =>
    sendSuccess(res, "System health retrieved successfully.", await getServiceHealth());

const getLogs = (req, res) => {
    let filters;
    try {
        filters = parseFilters(req.query);
    } catch (error) {
        if (error instanceof QueryValidationError) {
            return sendQueryValidationError(res, error);
        }
        throw error;
    }

    if (filters.search && !req.permissions.includes("system.logs.search")) {
        return res.status(403).json({
            success: false,
            message: "Searching system logs is not permitted.",
        });
    }

    return sendSuccess(res, "System request logs retrieved successfully.", {
        ...getTelemetryPage(filters),
        source: "in-memory API request events",
        persistentLogsAvailable: false,
    });
};

const getApiMonitor = (req, res) => {
    let filters;
    try {
        filters = parseFilters(req.query);
    } catch (error) {
        if (error instanceof QueryValidationError) {
            return sendQueryValidationError(res, error);
        }
        throw error;
    }

    return sendSuccess(res, "API activity retrieved successfully.", {
        ...getTelemetryPage({ ...filters, kind: "api" }),
        summary: getTelemetrySummary(),
        observedRoutes: getObservedApiRoutes(),
    });
};

const getApiErrors = (req, res) => {
    let filters;
    try {
        filters = parseFilters(req.query);
    } catch (error) {
        if (error instanceof QueryValidationError) {
            return sendQueryValidationError(res, error);
        }
        throw error;
    }

    return sendSuccess(res, "Failed API requests retrieved successfully.", {
        ...getTelemetryPage({
            ...filters,
            kind: "api",
            minimumStatus: 400,
        }),
    });
};

const getDatabase = async (_req, res) =>
    sendSuccess(res, "Database status retrieved successfully.", await getDatabaseMonitor());

const getDatabaseHealthStatus = async (_req, res) =>
    sendSuccess(res, "Database health retrieved successfully.", await getDatabaseHealth());

const getCache = (_req, res) =>
    sendSuccess(res, "Cache status retrieved successfully.", getCacheStatus());

const clearCache = async (_req, res) => {
    try {
        const result = await clearApplicationCache();
        recordSystemEvent("cache.clear");
        return sendSuccess(res, "Approved application caches cleared.", result);
    } catch (error) {
        if (error.message === "CACHE_UNAVAILABLE") {
            return res.status(503).json({
                success: false,
                message: "Redis is unavailable; application caches were not cleared.",
            });
        }
        console.error("Developer cache clear failed:", error.name);
        return res.status(503).json({
            success: false,
            message: "Application caches could not be cleared.",
        });
    }
};

const getConfig = (_req, res) =>
    sendSuccess(res, "Safe application configuration retrieved successfully.", getApplicationConfig());

const getIntegrations = (_req, res) =>
    sendSuccess(res, "Integration status retrieved successfully.", getIntegrationStatus());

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
