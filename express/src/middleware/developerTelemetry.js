"use strict";

const { recordApiRequest } = require("../services/developer/telemetry");

const developerTelemetry = (req, res, next) => {
    const startedAt = process.hrtime.bigint();

    res.once("finish", () => {
        const routePath =
            typeof req.route?.path === "string"
                ? `${req.baseUrl || ""}${req.route.path}`
                : "/unmatched";

        recordApiRequest({
            method: req.method,
            route: routePath,
            statusCode: res.statusCode,
            durationMs: Number(process.hrtime.bigint() - startedAt) / 1e6,
        });
    });

    next();
};

module.exports = developerTelemetry;
