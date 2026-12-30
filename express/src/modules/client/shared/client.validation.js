"use strict";

const { MAX_LIMIT, DEFAULT_LIMIT, MAX_DATABASE_ID } = require("./client.constants");

const createError = (statusCode, message) =>
    Object.assign(new Error(message), { statusCode });

const requireString = (value, name) => {
    if (typeof value !== "string") throw createError(400, `Invalid ${name}.`);
    return value;
};

const validateSlug = (value) => {
    const slug = requireString(value, "slug");
    if (slug.length > 200 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw createError(400, "Invalid slug.");
    }
    return slug;
};

const parsePositiveInteger = (value, name, defaultValue) => {
    if (value === undefined && defaultValue !== undefined) return defaultValue;
    const stringValue = requireString(value, name);
    if (!/^[1-9]\d*$/.test(stringValue)) throw createError(400, `Invalid ${name}.`);
    const number = Number(stringValue);
    if (!Number.isSafeInteger(number) || number > MAX_DATABASE_ID) {
        throw createError(400, `Invalid ${name}.`);
    }
    return number;
};

const parsePriceBound = (value, name) => {
    if (value === undefined) return null;
    if (typeof value === "boolean") throw createError(400, `Invalid ${name}.`);
    const stringValue = String(value).trim();
    if (!stringValue || !/^\d+(?:\.\d+)?$/.test(stringValue)) {
        throw createError(400, `Invalid ${name}.`);
    }
    const number = Number(stringValue);
    if (!Number.isFinite(number) || number < 0) throw createError(400, `Invalid ${name}.`);
    return number;
};

const parseOptionalSlugFilter = (value, name) => {
    if (value === undefined) return null;
    const trimmed = requireString(value, name).trim();
    if (!trimmed) return null;
    return validateSlug(trimmed);
};

const parsePageAndLimit = (query = {}) => {
    const page = parsePositiveInteger(query.page, "page", 1);
    const limit = parsePositiveInteger(query.limit, "limit", DEFAULT_LIMIT);
    if (limit > MAX_LIMIT) throw createError(400, `limit must not exceed ${MAX_LIMIT}.`);
    return { page, limit, offset: (page - 1) * limit };
};

const parseSearchQuery = (value) => {
    if (value === undefined) return null;
    const query = requireString(value, "search query").trim();
    if (!query) return null;
    if (query.length < 2 || query.length > 100) {
        throw createError(400, "Search query must be between 2 and 100 characters.");
    }
    return query;
};

const parseBoolean = (value, name, defaultValue = false) => {
    if (value === undefined) return defaultValue;
    if (value === "true") return true;
    if (value === "false") return false;
    throw createError(400, `${name} must be true or false.`);
};

const escapeLikePattern = (value) => value.replace(/[\\%_]/g, "\\$&");

const parseProductFilters = (query = {}, { categoryId } = {}) => {
    const { page, limit, offset } = parsePageAndLimit(query);
    const search = parseSearchQuery(query.q);
    const sort = query.sort === undefined ? "newest" : requireString(query.sort, "sort");
    const orderBy = {
        newest: [["createdAt", "DESC"], ["id", "DESC"]],
        price_asc: [["price", "ASC"], ["id", "ASC"]],
        price_desc: [["price", "DESC"], ["id", "DESC"]],
        name_asc: [["productName", "ASC"], ["id", "ASC"]],
    }[sort];
    if (!orderBy) {
        throw createError(400, "sort must be newest, price_asc, price_desc, or name_asc.");
    }

    const filterCategoryId = categoryId === undefined
        ? (query.categoryId === undefined
            ? null
            : parsePositiveInteger(query.categoryId, "categoryId"))
        : categoryId;
    const brandId = query.brandId === undefined
        ? null
        : parsePositiveInteger(query.brandId, "brandId");

    const categorySlug = categoryId === undefined
        ? parseOptionalSlugFilter(query.category, "category")
        : null;
    const brandSlug = parseOptionalSlugFilter(query.brand, "brand");

    const minPrice = parsePriceBound(query.minPrice, "minPrice");
    const maxPrice = parsePriceBound(query.maxPrice, "maxPrice");
    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
        throw createError(400, "minPrice must not exceed maxPrice.");
    }

    return {
        page, limit, offset, search, sort, orderBy,
        categoryId: filterCategoryId,
        brandId,
        categorySlug,
        brandSlug,
        minPrice,
        maxPrice,
        inStockOnly: parseBoolean(query.inStockOnly, "inStockOnly"),
    };
};

module.exports = {
    createError,
    requireString,
    validateSlug,
    parsePositiveInteger,
    parsePriceBound,
    parseOptionalSlugFilter,
    parsePageAndLimit,
    parseSearchQuery,
    parseBoolean,
    escapeLikePattern,
    parseProductFilters,
};