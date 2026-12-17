"use strict";

const MAX_RETAINED_EVENTS = 500;
const processStartedAt = new Date().toISOString();
const events = [];
let nextEventId = 1;
let totalRequests = 0;
let failedRequests = 0;
let serverErrors = 0;

const appendEvent = (event) => {
    events.push({ id: nextEventId++, ...event });
    if (events.length > MAX_RETAINED_EVENTS) events.shift();
};

const recordApiRequest = ({ method, route, statusCode, durationMs }) => {
    const status = Number(statusCode);
    if (!Number.isInteger(status) || status < 100 || status > 599) return;

    const safeMethod = String(method || "UNKNOWN").toUpperCase().slice(0, 12);
    const safeRoute = typeof route === "string" && route.startsWith("/")
        ? route.replace(/[\r\n?]/g, "").slice(0, 200)
        : "/unmatched";
    const severity = status >= 500 ? "error" : status >= 400 ? "warning" : "info";

    totalRequests += 1;
    if (status >= 400) failedRequests += 1;
    if (status >= 500) serverErrors += 1;

    appendEvent({
        kind: "api",
        timestamp: new Date().toISOString(),
        severity,
        method: safeMethod,
        route: safeRoute,
        statusCode: status,
        durationMs: Math.max(0, Math.round(Number(durationMs) || 0)),
        message: `${safeMethod} ${safeRoute} returned ${status}`,
    });
};

const recordSystemEvent = (action) => {
    if (action !== "cache.clear") {
        throw new TypeError("Unsupported system telemetry action.");
    }

    appendEvent({
        kind: "system",
        timestamp: new Date().toISOString(),
        severity: "info",
        method: "SYSTEM",
        route: action,
        statusCode: 200,
        durationMs: 0,
        message: "Application cache cleared",
    });
};

const getTelemetryPage = ({
    kind,
    severity,
    search,
    from,
    to,
    minimumStatus,
    page = 1,
    limit = 25,
} = {}) => {
    const normalizedSearch = String(search || "").trim().toLowerCase();
    const matches = events.filter((event) => {
        const eventTime = Date.parse(event.timestamp);
        if (kind && event.kind !== kind) return false;
        if (severity && event.severity !== severity) return false;
        if (minimumStatus && event.statusCode < minimumStatus) return false;
        if (from && eventTime < from) return false;
        if (to && eventTime > to) return false;
        if (
            normalizedSearch &&
            !`${event.method} ${event.route} ${event.statusCode} ${event.message}`
                .toLowerCase()
                .includes(normalizedSearch)
        ) {
            return false;
        }
        return true;
    }).reverse();

    const offset = (page - 1) * limit;
    const items = matches.slice(offset, offset + limit);

    return {
        items,
        pagination: {
            page,
            limit,
            total: matches.length,
            totalPages: Math.max(1, Math.ceil(matches.length / limit)),
        },
    };
};

const getObservedApiRoutes = () => {
    const routes = new Map();
    for (const event of events) {
        if (event.kind !== "api") continue;
        const key = `${event.method} ${event.route}`;
        if (!routes.has(key)) {
            routes.set(key, { method: event.method, route: event.route });
        }
    }
    return [...routes.values()].sort((left, right) =>
        `${left.method} ${left.route}`.localeCompare(`${right.method} ${right.route}`),
    );
};

const getTelemetrySummary = () => ({
    totalRequests,
    failedRequests,
    serverErrors,
    errorRate: totalRequests
        ? Number(((serverErrors / totalRequests) * 100).toFixed(2))
        : 0,
    retainedEvents: events.length,
    retentionLimit: MAX_RETAINED_EVENTS,
    processStartedAt,
});

module.exports = {
    MAX_RETAINED_EVENTS,
    getObservedApiRoutes,
    getTelemetryPage,
    getTelemetrySummary,
    recordApiRequest,
    recordSystemEvent,
};
