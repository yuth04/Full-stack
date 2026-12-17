"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {
    MAX_RETAINED_EVENTS,
    getTelemetryPage,
    getTelemetrySummary,
    recordApiRequest,
    recordSystemEvent,
} = require("../src/services/developer/telemetry");

test("telemetry stores only route metadata and provides filtered pages", () => {
    const before = getTelemetrySummary().totalRequests;
    recordApiRequest({
        method: "GET",
        route: "/api/v1/products/:id",
        statusCode: 503,
        durationMs: 17.4,
        body: "must not be recorded",
        authorization: "must not be recorded",
    });

    const result = getTelemetryPage({
        kind: "api",
        severity: "error",
        search: "products",
        page: 1,
        limit: 10,
    });

    assert.equal(getTelemetrySummary().totalRequests, before + 1);
    assert.equal(result.items[0].route, "/api/v1/products/:id");
    assert.equal(result.items[0].severity, "error");
    assert.equal(Object.hasOwn(result.items[0], "body"), false);
    assert.equal(Object.hasOwn(result.items[0], "authorization"), false);
});

test("system events are restricted to approved actions", () => {
    assert.throws(() => recordSystemEvent("arbitrary.command"), /Unsupported/);
    recordSystemEvent("cache.clear");

    const result = getTelemetryPage({ kind: "system", search: "cache.clear" });
    assert.equal(result.items[0].route, "cache.clear");
});

test("telemetry retention is bounded", () => {
    for (let index = 0; index < MAX_RETAINED_EVENTS + 1; index += 1) {
        recordApiRequest({
            method: "GET",
            route: "/api/v1/health",
            statusCode: 200,
            durationMs: 1,
        });
    }

    assert.equal(getTelemetrySummary().retainedEvents, MAX_RETAINED_EVENTS);
});
