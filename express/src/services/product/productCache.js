const { redis } = require("../../../config/redis"); // Adjust path to your redis config
const websiteCache = require("../website/websiteCache");
const CACHE_TTL = 60;

const buildProductListCacheKey = (
    page,
    limit,
    { categoryId, brandId } = {},
) =>
    `products:v2:page:${page}:limit:${limit}:category:${categoryId ?? "all"}:brand:${brandId ?? "all"}`;

/**
 * Clear product cache entries. Without an ID, clears all cached lists and details.
 */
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
        await websiteCache.clearProducts();
        
        console.log(`Product cache cleared ${productId ? `for ID: ${productId}` : "globally"}.`);
    } catch (err) {
        console.error("Redis cache clear error:", err.message);
    }
};

/**
 * Get a paginated list of products from the cache
 */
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

/**
 * Save a paginated list of products to the cache
 */
const setCachedProducts = async (page, limit, data, filters = {}) => {
    if (!redis.isReady) return;
    try {
        const cacheKey = buildProductListCacheKey(page, limit, filters);
        await redis.setEx(cacheKey, CACHE_TTL, JSON.stringify(data));
    } catch (err) {
        console.error("Redis set error:", err.message);
    }
};

/**
 * Get a single product by ID from the cache
 */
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

/**
 * Save a single product by ID to the cache
 */
const setCachedProductById = async (id, data) => {
    if (!redis.isReady) return;
    try {
        await redis.setEx(`products:v2:${id}`, CACHE_TTL, JSON.stringify(data));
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
