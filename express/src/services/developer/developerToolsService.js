"use strict";

const sequelize = require("../../../config/database");
const { redis } = require("../../../config/redis");
const applicationPackage = require("../../../package.json");

const CACHE_NAMESPACES = [
    { name: "products", pattern: "products:*" },
    { name: "categories", pattern: "categories:*" },
    { name: "brands", pattern: "brands:*" },
    { name: "legacy brands", pattern: "brands.all" },
    { name: "product variants", pattern: "productVariants:*" },
    { name: "staff", pattern: "staffs:*" },
    { name: "laptop specifications", pattern: "laptopSpecifications.all" },
];

const getDatabaseStatus = async () => {
    try {
        await sequelize.authenticate();
        return "connected";
    } catch {
        return "unavailable";
    }
};

const getRedisStatus = async () => {
    if (!redis.isReady) return "unavailable";
    try {
        await redis.ping();
        return "connected";
    } catch {
        return "unavailable";
    }
};

const getServiceHealth = async () => {
    const [database, redisStatus] = await Promise.all([
        getDatabaseStatus(),
        getRedisStatus(),
    ]);

    return {
        backend: "running",
        database: {
            status: database,
            dialect: sequelize.getDialect(),
        },
        redis: { status: redisStatus },
        uptimeSeconds: Math.floor(process.uptime()),
        environment: process.env.NODE_ENV || "unspecified",
        version: applicationPackage.version,
        checkedAt: new Date().toISOString(),
    };
};

const getDatabaseMonitor = async () => ({
    status: await getDatabaseStatus(),
    dialect: sequelize.getDialect(),
    migrationTracking: "not available",
});

const getDatabaseHealth = async () => {
    const startedAt = process.hrtime.bigint();
    try {
        await sequelize.query("SELECT 1");
        return {
            status: "healthy",
            responseTimeMs: Math.max(
                0,
                Math.round(Number(process.hrtime.bigint() - startedAt) / 1e6),
            ),
        };
    } catch {
        return {
            status: "unavailable",
            responseTimeMs: null,
        };
    }
};

const getCacheStatus = () => ({
    status: redis.isReady ? "connected" : "unavailable",
    managedNamespaces: CACHE_NAMESPACES.map(({ name }) => name),
    tokenRevocationRecordsExcluded: true,
});

const deleteMatchingKeys = async (redisClient, pattern) => {
    let deleted = 0;
    let batch = [];

    for await (const key of redisClient.scanIterator({
        MATCH: pattern,
        COUNT: 100,
    })) {
        batch.push(key);
        if (batch.length === 100) {
            deleted += await redisClient.del(batch);
            batch = [];
        }
    }

    if (batch.length) deleted += await redisClient.del(batch);
    return deleted;
};

const clearApplicationCache = async (redisClient = redis) => {
    if (!redisClient.isReady) {
        throw new Error("CACHE_UNAVAILABLE");
    }
    if (typeof redisClient.scanIterator !== "function") {
        throw new Error("CACHE_SCAN_UNAVAILABLE");
    }

    let deletedKeys = 0;
    for (const namespace of CACHE_NAMESPACES) {
        deletedKeys += await deleteMatchingKeys(redisClient, namespace.pattern);
    }

    return {
        deletedKeys,
        clearedNamespaces: CACHE_NAMESPACES.map(({ name }) => name),
        tokenRevocationRecordsExcluded: true,
    };
};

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
                process.env.DB_HOST && process.env.DB_NAME && process.env.DB_USER,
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
    clearApplicationCache,
    getApplicationConfig,
    getCacheStatus,
    getDatabaseHealth,
    getDatabaseMonitor,
    getIntegrationStatus,
    getServiceHealth,
};
