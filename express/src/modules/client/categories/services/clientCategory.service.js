"use strict";

const { Op } = require("sequelize");
const repo = require("../repositories/clientCategory.repository");
const clientCache = require("../../shared/clientCache");
const {
    toPublicCategory,
    makePagination,
    stableQueryKey,
} = require("../../shared/clientSerializers");
const {
    parsePageAndLimit,
    parseSearchQuery,
    escapeLikePattern,
} = require("../../shared/client.validation");

const listCategories = async (query = {}) => {
    const { page, limit, offset } = parsePageAndLimit(query);
    const search = parseSearchQuery(query.q);
    const cacheKey = stableQueryKey(clientCache.CATEGORY_PREFIX, { page, limit, q: search });

    const cached = await clientCache.get(cacheKey);
    if (cached) return cached;

    const where = { isActive: true };
    if (search) where.name = { [Op.iLike]: `%${escapeLikePattern(search)}%` };

    const { count, rows } = await repo.findAndCount({
        where,
        attributes: ["id", "slug", "name", "description", "logo"],
        limit,
        offset,
    });

    const result = {
        items: rows.map(toPublicCategory),
        pagination: makePagination({ page, limit, total: count }),
    };

    await clientCache.set(cacheKey, result);
    return result;
};

module.exports = { listCategories };