"use strict";

const { MAX_RETAINED_EVENTS } = require("../constants/developerTools.constants");

const events = [];
const processStartedAt = new Date().toISOString();

let nextEventId = 1;
let totalRequests = 0;
let failedRequests = 0;
let serverErrors = 0;

const appendEvent = (event) => {
    events.push({
        id: nextEventId++,
        ...event,
    });

    if (events.length > MAX_RETAINED_EVENTS) {
        events.shift();
    }
};

const saveApiRequest = ({
    method,
    route,
    statusCode,
    durationMs,
}) => {
    const status = Number(statusCode);

    if (!Number.isInteger(status) || status < 100 || status > 599) {
        return;
    }

    const safeMethod = String(method || "UNKNOWN")
        .toUpperCase()
        .slice(0, 12);

    const safeRoute =
        typeof route === "string" && route.startsWith("/")
            ? route.replace(/[\r\n?]/g, "").slice(0, 200)
            : "/unmatched";

    const severity =
        status >= 500
            ? "error"
            : status >= 400
              ? "warning"
              : "info";

    totalRequests++;

    if (status >= 400) failedRequests++;
    if (status >= 500) serverErrors++;

    appendEvent({
        kind: "api",
        timestamp: new Date().toISOString(),
        severity,
        method: safeMethod,
        route: safeRoute,
        statusCode: status,
        durationMs: Math.max(
            0,
            Math.round(Number(durationMs) || 0),
        ),
        message: `${safeMethod} ${safeRoute} returned ${status}`,
    });
};

const saveSystemEvent = (action) => {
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

const findEvents = () => [...events];

const getCounters = () => ({
    totalRequests,
    failedRequests,
    serverErrors,
    processStartedAt,
    retainedEvents: events.length,
    retentionLimit: MAX_RETAINED_EVENTS,
});

module.exports = {
    saveApiRequest,
    saveSystemEvent,
    findEvents,
    getCounters,
};