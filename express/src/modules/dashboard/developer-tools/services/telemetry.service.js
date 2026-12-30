"use strict";

const telemetryRepo = require("../repositories/telemetry.repository");

const recordApiRequest = (data) => {
    telemetryRepo.saveApiRequest(data);
};

const recordSystemEvent = (action) => {
    telemetryRepo.saveSystemEvent(action);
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
    const normalizedSearch = String(search || "")
        .trim()
        .toLowerCase();

    const matches = telemetryRepo.findEvents().filter((event) => {
        const eventTime = Date.parse(event.timestamp);

        if (kind && event.kind !== kind) return false;
        if (severity && event.severity !== severity) return false;

        if (
            minimumStatus !== undefined &&
            event.statusCode < minimumStatus
        ) {
            return false;
        }

        if (from !== undefined && eventTime < from) return false;
        if (to !== undefined && eventTime > to) return false;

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
            totalPages: Math.max(
                1,
                Math.ceil(matches.length / limit),
            ),
        },
    };
};

const getObservedApiRoutes = () => {
    const routes = new Map();

    for (const event of telemetryRepo.findEvents()) {
        if (event.kind !== "api") continue;

        const key = `${event.method} ${event.route}`;

        if (!routes.has(key)) {
            routes.set(key, {
                method: event.method,
                route: event.route,
            });
        }
    }

    return [...routes.values()].sort((left, right) =>
        `${left.method} ${left.route}`.localeCompare(
            `${right.method} ${right.route}`,
        ),
    );
};

const getTelemetrySummary = () => {
    const counters = telemetryRepo.getCounters();

    return {
        totalRequests: counters.totalRequests,
        failedRequests: counters.failedRequests,
        serverErrors: counters.serverErrors,
        errorRate: counters.totalRequests
            ? Number(
                  (
                      (counters.serverErrors / counters.totalRequests) *
                      100
                  ).toFixed(2),
              )
            : 0,
        retainedEvents: counters.retainedEvents,
        retentionLimit: counters.retentionLimit,
        processStartedAt: counters.processStartedAt,
    };
};

module.exports = {
    recordApiRequest,
    recordSystemEvent,
    getTelemetryPage,
    getObservedApiRoutes,
    getTelemetrySummary,
};