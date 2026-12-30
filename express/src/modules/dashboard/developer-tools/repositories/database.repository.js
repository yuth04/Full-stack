"use strict";

const sequelize = require("../../../../../config/database");

const checkConnection = async () => {
    try {
        await sequelize.authenticate();
        return true;
    } catch {
        return false;
    }
};

const checkHealth = async () => {
    const startedAt = process.hrtime.bigint();

    try {
        await sequelize.query("SELECT 1");

        return {
            status: "healthy",
            responseTimeMs: Math.max(
                0,
                Math.round(
                    Number(process.hrtime.bigint() - startedAt) / 1e6,
                ),
            ),
        };
    } catch {
        return {
            status: "unavailable",
            responseTimeMs: null,
        };
    }
};

const getDialect = () => sequelize.getDialect();

module.exports = {
    checkConnection,
    checkHealth,
    getDialect,
};