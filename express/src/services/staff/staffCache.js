"use strict";

const { redis } = require("../../../config/redis");

const VERSION_KEY = "staffs.cache.version";

const getStaffCacheKey = async (page, limit) => {
    let version = await redis.get(VERSION_KEY);
    if (version === null) {
        version = String(await redis.incr(VERSION_KEY));
    }
    return `staffs:${version}:${page}:${limit}`;
};

const invalidateStaffCache = async () => redis.incr(VERSION_KEY);

module.exports = {
    getStaffCacheKey,
    invalidateStaffCache,
};
