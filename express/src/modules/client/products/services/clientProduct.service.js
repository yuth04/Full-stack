"use strict";

const { Op } = require("sequelize");
const repo = require("../repositories/clientProduct.repository");
const clientCache = require("../../shared/clientCache");
const {
    toPlain,
    toPublicProductListItem,
    toPublicProductDetail,
    makePagination,
    stableQueryKey,
} = require("../../shared/clientSerializers");
const {
    createError,
    validateSlug,
    parsePositiveInteger,
    escapeLikePattern,
    parseProductFilters,
} = require("../../shared/client.validation");

const inventoryService = require("../../../dashboard/inventory/services/inventory.service");

/* ---------- listing ---------- */

const getProductListing = async (query, options = {}) => {
    const filters = parseProductFilters(query, options);

    let resolvedCategoryId = filters.categoryId;
    if (resolvedCategoryId === null && filters.categorySlug) {
        const c = await repo.findActiveCategoryBySlug(filters.categorySlug);
        resolvedCategoryId = c ? c.id : -1;
    }
    let resolvedBrandId = filters.brandId;
    if (resolvedBrandId === null && filters.brandSlug) {
        const b = await repo.findActiveBrandBySlug(filters.brandSlug);
        resolvedBrandId = b ? b.id : -1;
    }

    const cacheable = !filters.inStockOnly;
    const cacheKey = stableQueryKey(clientCache.PRODUCT_PREFIX, {
        page: filters.page,
        limit: filters.limit,
        q: filters.search,
        sort: filters.sort,
        categoryId: resolvedCategoryId,
        brandId: resolvedBrandId,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
    });

    if (cacheable) {
        const cached = await clientCache.get(cacheKey);
        if (cached) return cached;
    }

    const where = { isActive: true };
    if (resolvedCategoryId !== null) where.categoryId = resolvedCategoryId;
    if (resolvedBrandId !== null) where.brandId = resolvedBrandId;

    if (filters.minPrice !== null && filters.maxPrice !== null) {
        where.price = { [Op.between]: [filters.minPrice, filters.maxPrice] };
    } else if (filters.minPrice !== null) {
        where.price = { [Op.gte]: filters.minPrice };
    } else if (filters.maxPrice !== null) {
        where.price = { [Op.lte]: filters.maxPrice };
    }

    if (filters.search) {
        const pattern = `%${escapeLikePattern(filters.search)}%`;
        const variants = await repo.findActiveVariantsMatchingSku(pattern);
        where[Op.or] = [
            { productName: { [Op.iLike]: pattern } },
            { id: { [Op.in]: variants.map((v) => Number(v.productId)) } },
        ];
    }

    if (filters.inStockOnly) {
        const ids = await inventoryService.getPublicInStockProductIds();
        where.id = { [Op.in]: ids };
    }

    const { count, rows } = await repo.findProductsAndCount({
        where,
        limit: filters.limit,
        offset: filters.offset,
        order: filters.orderBy,
        requireCategory: resolvedCategoryId !== null,
        requireBrand: resolvedBrandId !== null,
    });

    const result = {
        items: rows.map(toPublicProductListItem),
        pagination: makePagination({ page: filters.page, limit: filters.limit, total: count }),
    };

    if (cacheable) await clientCache.set(cacheKey, result);
    return result;
};

const listProducts = (query) => getProductListing(query);

const listCategoryProducts = async (slug, query) => {
    const c = await repo.findActiveCategoryBySlug(validateSlug(slug));
    if (!c) throw createError(404, "Category not found.");
    if (query.categoryId !== undefined) {
        throw createError(400, "categoryId is not supported on category product routes.");
    }
    return getProductListing(query, { categoryId: c.id });
};

/* ---------- single product ---------- */

const getProductBySlug = async (value) => {
    const slug = validateSlug(value);
    const cacheKey = `${clientCache.PRODUCT_PREFIX}detail:${encodeURIComponent(slug)}`;
    const cached = await clientCache.get(cacheKey);
    if (cached) return cached;

    const product = await repo.findProductBySlugWithDetails(slug);
    if (!product) throw createError(404, "Product not found.");

    const result = toPublicProductDetail(product);
    await clientCache.set(cacheKey, result);
    return result;
};

const getProductAvailability = async (value, query = {}) => {
    const slug = validateSlug(value);
    const product = await repo.findProductBySlugWithVariantIds(slug);
    if (!product) throw createError(404, "Product not found.");

    const pd = toPlain(product);
    const active = pd.variants || [];
    const variantId = query.variantId === undefined
        ? null
        : parsePositiveInteger(query.variantId, "variantId");

    let variantIds;
    if (variantId !== null) {
        if (!active.some((v) => Number(v.id) === variantId)) {
            throw createError(404, "Product variant not found.");
        }
        variantIds = [variantId];
    } else {
        variantIds = active.length ? active.map((v) => Number(v.id)) : null;
    }

    const map = await inventoryService.getPublicAvailability({ productId: pd.id, variantIds });
    const inStock = variantId !== null
        ? (map.get(variantId) || 0) > 0
        : variantIds === null
            ? (map.get(null) || 0) > 0
            : variantIds.some((id) => (map.get(id) || 0) > 0);

    return { productSlug: slug, ...(variantId !== null ? { variantId } : {}), inStock };
};

module.exports = {
    listProducts,
    listCategoryProducts,
    getProductBySlug,
    getProductAvailability,
};