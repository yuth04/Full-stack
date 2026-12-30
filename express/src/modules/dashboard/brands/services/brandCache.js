"use strict";

const { redis } = require("../../../../../config/redis");
const websiteCache = require("../../../client/website/websiteCache");
const {
    BRAND_CACHE_TTL,
    BRAND_CACHE_PREFIX,
} = require("../constants/brand.constants");

const buildBrandListCacheKey = (page, limit, search, includeProducts) =>
    `${BRAND_CACHE_PREFIX}:page:${page}:limit:${limit}:search:${encodeURIComponent(
        search.trim().toLowerCase(),
    )}:products:${includeProducts ? "1" : "0"}`;

const getCachedBrands = async (page, limit, search, includeProducts = true) => {
    if (!redis.isReady) return null;

    try {
        const cached = await redis.get(
            buildBrandListCacheKey(page, limit, search, includeProducts),
        );
        return cached ? JSON.parse(cached) : null;
    } catch (error) {
        console.error("Brand cache read error:", error.message);
        return null;
    }
};

const setCachedBrands = async (
    page,
    limit,
    search,
    data,
    includeProducts = true,
) => {
    if (!redis.isReady) return;

    try {
        await redis.setEx(
            buildBrandListCacheKey(page, limit, search, includeProducts),
            BRAND_CACHE_TTL,
            JSON.stringify(data),
        );
    } catch (error) {
        console.error("Brand cache write error:", error.message);
    }
};

const clearBrandCache = async () => {
    if (!redis.isReady) return;

    try {
        const keys = await redis.keys("brands:*");
        if (keys.length) await redis.del(keys);
        await redis.del("brands.all");
        if (websiteCache?.clearBrands) await websiteCache.clearBrands();
    } catch (error) {
        console.error("Brand cache clear error:", error.message);
    }
};

module.exports = {
    clearBrandCache,
    getCachedBrands,
    setCachedBrands,
};