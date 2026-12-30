"use strict";

const { redis } = require("../../../../config/redis");

const CACHE_TTL = 60;
const PRODUCT_PREFIX = "website:products:";
const CATEGORY_PREFIX = "website:categories:";
const BRAND_PREFIX = "website:brands:";

const get = async (key) => {
    if (!redis.isReady) return null;
    try {
        const cached = await redis.get(key);
        return cached ? JSON.parse(cached) : null;
    } catch (error) {
        console.error("Client cache read error:", error.message);
        return null;
    }
};

const set = async (key, value) => {
    if (!redis.isReady) return;
    try {
        await redis.setEx(key, CACHE_TTL, JSON.stringify(value));
    } catch (error) {
        console.error("Client cache write error:", error.message);
    }
};

const clearByPrefix = async (prefix) => {
    if (!redis.isReady) return;
    try {
        const keys = await redis.keys(`${prefix}*`);
        if (keys.length) await redis.del(keys);
    } catch (error) {
        console.error(`Client cache clear (${prefix}) error:`, error.message);
    }
};

const clearProducts = () => clearByPrefix(PRODUCT_PREFIX);
const clearCategories = () => clearByPrefix(CATEGORY_PREFIX);
const clearBrands = () => clearByPrefix(BRAND_PREFIX);
const clearAll = () => Promise.all([clearProducts(), clearCategories(), clearBrands()]);

module.exports = {
    PRODUCT_PREFIX,
    CATEGORY_PREFIX,
    BRAND_PREFIX,
    get,
    set,
    clearProducts,
    clearCategories,
    clearBrands,
    clearAll,
};