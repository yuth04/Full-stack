"use strict";

const { redis } = require("../../../../../config/redis");

const clearProductVariantCache = async () => {
    if (!redis.isReady) return;
    try {
        const keys = await redis.keys("product_variants:*");
        if (keys.length > 0) await redis.del(keys);
        console.log("Product variant cache cleared.");
    } catch (err) {
        console.error("Product variant cache clear error:", err.message);
    }
};

module.exports = {
    clearProductVariantCache,
};