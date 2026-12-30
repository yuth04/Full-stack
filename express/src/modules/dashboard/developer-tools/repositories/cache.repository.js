"use strict";

const { redis } = require("../../../../../config/redis");

const { CACHE_NAMESPACES } = require("../constants/developerTools.constants");

const checkConnection = async () => {
    if (!redis.isReady) return false;

    try {
        await redis.ping();
        return true;
    } catch {
        return false;
    }
};

const getStatus = () => ({
    status: redis.isReady ? "connected" : "unavailable",
    managedNamespaces: CACHE_NAMESPACES.map(({ name }) => name),
    tokenRevocationRecordsExcluded: true,
});

const deleteMatchingKeys = async (pattern) => {
    let deleted = 0;
    let batch = [];

    for await (const key of redis.scanIterator({
        MATCH: pattern,
        COUNT: 100,
    })) {
        batch.push(key);

        if (batch.length >= 100) {
            deleted += await redis.del(batch);
            batch = [];
        }
    }

    if (batch.length > 0) {
        deleted += await redis.del(batch);
    }

    return deleted;
};

const clearApplicationCache = async () => {
    if (!redis.isReady) {
        throw new Error("CACHE_UNAVAILABLE");
    }

    if (typeof redis.scanIterator !== "function") {
        throw new Error("CACHE_SCAN_UNAVAILABLE");
    }

    let deletedKeys = 0;

    for (const namespace of CACHE_NAMESPACES) {
        deletedKeys += await deleteMatchingKeys(namespace.pattern);
    }

    return {
        deletedKeys,
        clearedNamespaces: CACHE_NAMESPACES.map(({ name }) => name),
        tokenRevocationRecordsExcluded: true,
    };
};

module.exports = {
    checkConnection,
    getStatus,
    clearApplicationCache,
};