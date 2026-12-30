"use strict";

const { redis } = require("../../../../../config/redis");
const websiteCache = require("../../../client/website/websiteCache");
const { PRODUCT_CACHE_TTL } = require("../constants/product.constants");

const buildProductListCacheKey = (page, limit, { categoryId, brandId } = {}) =>
    `products:v2:page:${page}:limit:${limit}:category:${categoryId ?? "all"}:brand:${brandId ?? "all"}`;

const clearProductCache = async (productId = null) => {
    if (!redis.isReady) return;

    try {
        const keys = productId
            ? [
                `products:${productId}`,
                `products:v2:${productId}`,
                ...(await redis.keys("products:page:*")),
                ...(await redis.keys("products:v2:page:*")),
            ]
            : await redis.keys("products:*");

        if (keys.length > 0) await redis.del(keys);
        if (websiteCache?.clearProducts) await websiteCache.clearProducts();

        console.log(
            `Product cache cleared ${productId ? `for ID: ${productId}` : "globally"}.`,
        );
    } catch (err) {
        console.error("Redis cache clear error:", err.message);
    }
};

const getCachedProducts = async (page, limit, filters = {}) => {
    if (!redis.isReady) return null;
    try {
        const cacheKey = buildProductListCacheKey(page, limit, filters);
        const cached = await redis.get(cacheKey);
        return cached ? JSON.parse(cached) : null;
    } catch (err) {
        console.error("Redis get error:", err.message);
        return null;
    }
};

const setCachedProducts = async (page, limit, data, filters = {}) => {
    if (!redis.isReady) return;
    try {
        const cacheKey = buildProductListCacheKey(page, limit, filters);
        await redis.setEx(cacheKey, PRODUCT_CACHE_TTL, JSON.stringify(data));
    } catch (err) {
        console.error("Redis set error:", err.message);
    }
};

const getCachedProductById = async (id) => {
    if (!redis.isReady) return null;
    try {
        const cached = await redis.get(`products:v2:${id}`);
        return cached ? JSON.parse(cached) : null;
    } catch (err) {
        console.error("Redis get error:", err.message);
        return null;
    }
};

const setCachedProductById = async (id, data) => {
    if (!redis.isReady) return;
    try {
        await redis.setEx(`products:v2:${id}`, PRODUCT_CACHE_TTL, JSON.stringify(data));
    } catch (err) {
        console.error("Redis set error:", err.message);
    }
};

module.exports = {
    clearProductCache,
    getCachedProducts,
    setCachedProducts,
    getCachedProductById,
    setCachedProductById,
};