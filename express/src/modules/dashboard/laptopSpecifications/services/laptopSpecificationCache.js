"use strict";

const { redis } = require("../../../../../config/redis");
const productCache = require("../../products/services/productCache");
const {
    LAPTOP_SPEC_CACHE_KEY,
    LAPTOP_SPEC_CACHE_TTL,
} = require("../constants/laptopSpecification.constants");

const getCachedSpecifications = async () => {
    if (!redis.isReady) return null;
    try {
        const cached = await redis.get(LAPTOP_SPEC_CACHE_KEY);
        return cached ? JSON.parse(cached) : null;
    } catch (error) {
        console.error("LaptopSpecification cache read error:", error.message);
        return null;
    }
};

const setCachedSpecifications = async (data) => {
    if (!redis.isReady) return;
    try {
        await redis.setEx(
            LAPTOP_SPEC_CACHE_KEY,
            LAPTOP_SPEC_CACHE_TTL,
            JSON.stringify(data),
        );
    } catch (error) {
        console.error("LaptopSpecification cache write error:", error.message);
    }
};

const clearLaptopSpecificationCache = async () => {
    try {
        if (redis.isReady) {
            await redis.del(LAPTOP_SPEC_CACHE_KEY);
        }
        await productCache.clearProductCache();
    } catch (error) {
        console.error("LaptopSpecification cache clear error:", error.message);
    }
};

module.exports = {
    getCachedSpecifications,
    setCachedSpecifications,
    clearLaptopSpecificationCache,
};