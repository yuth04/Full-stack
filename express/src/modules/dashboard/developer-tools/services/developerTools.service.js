"use strict";

const databaseRepo = require("../repositories/database.repository");
const cacheRepo = require("../repositories/cache.repository");

const applicationPackage = require("../../../../../package.json");

const getServiceHealth = async () => {
    const [database, redisStatus] = await Promise.all([
        databaseRepo.checkConnection(),
        cacheRepo.checkConnection(),
    ]);

    return {
        backend: "running",
        database: {
            status: database ? "connected" : "unavailable",
            dialect: databaseRepo.getDialect(),
        },
        redis: {
            status: redisStatus ? "connected" : "unavailable",
        },
        uptimeSeconds: Math.floor(process.uptime()),
        environment: process.env.NODE_ENV || "unspecified",
        version: applicationPackage.version,
        checkedAt: new Date().toISOString(),
    };
};

const getDatabaseMonitor = async () => ({
    status: (await databaseRepo.checkConnection())
        ? "connected"
        : "unavailable",
    dialect: databaseRepo.getDialect(),
    migrationTracking: "not available",
});

const getDatabaseHealth = async () => databaseRepo.checkHealth();

const getCacheStatus = () => cacheRepo.getStatus();

const clearApplicationCache = async () =>
    cacheRepo.clearApplicationCache();

const getApplicationConfig = () => ({
    environment: process.env.NODE_ENV || "unspecified",
    nodeVersion: process.version,
    platform: process.platform,
    version: applicationPackage.version,
    uptimeSeconds: Math.floor(process.uptime()),
});

const getIntegrationStatus = () => ({
    integrations: [
        {
            name: "PostgreSQL",
            configured: Boolean(
                process.env.DB_HOST &&
                process.env.DB_NAME &&
                process.env.DB_USER,
            ),
        },
        {
            name: "Redis",
            configured: Boolean(process.env.REDIS_URL),
        },
        {
            name: "Cloudinary",
            configured: Boolean(
                process.env.CLOUDINARY_CLOUD_NAME &&
                process.env.CLOUDINARY_API_KEY &&
                process.env.CLOUDINARY_API_SECRET,
            ),
        },
    ],
});

module.exports = {
    getServiceHealth,
    getDatabaseMonitor,
    getDatabaseHealth,
    getCacheStatus,
    clearApplicationCache,
    getApplicationConfig,
    getIntegrationStatus,
};