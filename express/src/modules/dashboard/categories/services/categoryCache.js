"use strict";

const { redis } = require("../../../../../config/redis");
const websiteCache = require("../../../client/website/websiteCache");
const {
    CATEGORY_CACHE_TTL,
    CATEGORY_CACHE_PREFIX,
} = require("../constants/category.constants");

const buildCategoryListCacheKey = (page, limit, search, includeProducts) =>
    `${CATEGORY_CACHE_PREFIX}:page:${page}:limit:${limit}:search:${encodeURIComponent(
        search.trim().toLowerCase(),
    )}:products:${includeProducts ? "1" : "0"}`;

const getCachedCategories = async (
    page,
    limit,
    search,
    includeProducts = true,
) => {
    if (!redis.isReady) return null;

    try {
        const cached = await redis.get(
            buildCategoryListCacheKey(page, limit, search, includeProducts),
        );
        return cached ? JSON.parse(cached) : null;
    } catch (error) {
        console.error("Category cache read error:", error.message);
        return null;
    }
};

const setCachedCategories = async (
    page,
    limit,
    search,
    data,
    includeProducts = true,
) => {
    if (!redis.isReady) return;

    try {
        await redis.setEx(
            buildCategoryListCacheKey(page, limit, search, includeProducts),
            CATEGORY_CACHE_TTL,
            JSON.stringify(data),
        );
    } catch (error) {
        console.error("Category cache write error:", error.message);
    }
};

const clearCategoryCache = async () => {
    if (!redis.isReady) return;

    try {
        const keys = await redis.keys("categories:*");
        if (keys.length) await redis.del(keys);
        if (websiteCache?.clearCategories) await websiteCache.clearCategories();
    } catch (error) {
        console.error("Category cache clear error:", error.message);
    }
};

module.exports = {
    clearCategoryCache,
    getCachedCategories,
    setCachedCategories,
};