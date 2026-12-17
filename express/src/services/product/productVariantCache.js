"use strict";

const { redis } = require("../../../config/redis");

const CACHE_TTL = 60;
const CACHE_PREFIX = "productVariants:v2";

const buildListCacheKey = (page, limit) =>
  `${CACHE_PREFIX}:list:${page}:${limit}`;

const getCachedProductVariants = async (page, limit) => {
  if (!redis.isReady) return null;

  try {
    const cached = await redis.get(buildListCacheKey(page, limit));
    return cached ? JSON.parse(cached) : null;
  } catch (error) {
    console.error("Product variant cache read error:", error.message);
    return null;
  }
};

const setCachedProductVariants = async (page, limit, data) => {
  if (!redis.isReady) return;

  try {
    await redis.setEx(
      buildListCacheKey(page, limit),
      CACHE_TTL,
      JSON.stringify(data),
    );
  } catch (error) {
    console.error("Product variant cache write error:", error.message);
  }
};

const clearProductVariantCache = async () => {
  if (!redis.isReady) return;

  try {
    const keys = await redis.keys("productVariants:*");
    if (keys.length) await redis.del(keys);
  } catch (error) {
    console.error("Product variant cache clear error:", error.message);
  }
};

module.exports = {
  clearProductVariantCache,
  getCachedProductVariants,
  setCachedProductVariants,
};
