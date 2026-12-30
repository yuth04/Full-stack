"use strict";

const { Op } = require("sequelize");
const repo = require("../repositories/clientBrand.repository");
const clientCache = require("../../shared/clientCache");
const {
    toPublicBrand,
    makePagination,
    stableQueryKey,
} = require("../../shared/clientSerializers");
const {
    parsePageAndLimit,
    parseSearchQuery,
    escapeLikePattern,
} = require("../../shared/client.validation");

const listBrands = async (query = {}) => {
    const { page, limit, offset } = parsePageAndLimit(query);
    const search = parseSearchQuery(query.q);
    const cacheKey = stableQueryKey(clientCache.BRAND_PREFIX, { page, limit, q: search });

    const cached = await clientCache.get(cacheKey);
    if (cached) return cached;

    const where = { isActive: true };
    if (search) where.name = { [Op.iLike]: `%${escapeLikePattern(search)}%` };

    const { count, rows } = await repo.findAndCount({
        where,
        attributes: ["id", "slug", "name", "logo"],
        limit,
        offset,
    });

    const result = {
        items: rows.map(toPublicBrand),
        pagination: makePagination({ page, limit, total: count }),
    };

    await clientCache.set(cacheKey, result);
    return result;
};

module.exports = { listBrands };