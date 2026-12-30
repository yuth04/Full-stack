"use strict";

const { getPaginationData } = require("../../../../utils/pagination");
const repo = require("../repositories/laptopSpecification.repository");
const {
    getCachedSpecifications,
    setCachedSpecifications,
    clearLaptopSpecificationCache,
} = require("./laptopSpecificationCache");
const {
    createError,
    parseSpecificationId,
    parseOptionalProductId,
    normalizeSpecificationFields,
} = require("../validators/laptopSpecification.validation");
const { LAPTOP_SPEC_MESSAGES } = require("../constants/laptopSpecification.constants");

/* ---------- read ---------- */

const listSpecifications = async ({ page, limit, offset }) => {
    const cachedData = await getCachedSpecifications();
    if (cachedData) {
        return { fromCache: true, ...cachedData };
    }

    const { count, rows: specifications } = await repo.findAndCountAll({
        limit,
        offset,
    });

    const responseData = {
        data: specifications,
        pagination: getPaginationData(count, page, limit),
    };

    await setCachedSpecifications(responseData);

    return { fromCache: false, ...responseData };
};

const getSpecificationById = async (rawId) => {
    const id = parseSpecificationId(rawId);
    const specification = await repo.findByIdWithProduct(id);
    if (!specification) {
        throw createError(404, LAPTOP_SPEC_MESSAGES.NOT_FOUND);
    }
    return specification;
};

/* ---------- product validation ---------- */

const ensureProductExists = async (productId) => {
    if (productId === null || productId === undefined) return;
    const product = await repo.findProductById(productId);
    if (!product) {
        throw createError(404, LAPTOP_SPEC_MESSAGES.PRODUCT_NOT_FOUND);
    }
};

/* ---------- create ---------- */

const createSpecification = async (body = {}) => {
    const productId = parseOptionalProductId(body.product_id);
    await ensureProductExists(productId);

    const fields = normalizeSpecificationFields(body);

    const specification = await repo.create({
        product_id: productId ?? null,
        ...fields,
    });

    await clearLaptopSpecificationCache();

    return specification;
};

/* ---------- update ---------- */

const updateSpecification = async (rawId, body = {}) => {
    const id = parseSpecificationId(rawId);
    const specification = await repo.findById(id);
    if (!specification) {
        throw createError(404, LAPTOP_SPEC_MESSAGES.NOT_FOUND);
    }

    const productId = parseOptionalProductId(body.product_id);
    if (productId !== undefined) {
        await ensureProductExists(productId);
        specification.product_id = productId;
    }

    const fields = normalizeSpecificationFields(body);
    for (const [key, value] of Object.entries(fields)) {
        if (value !== undefined) {
            specification[key] = value;
        }
    }

    await specification.save();
    await clearLaptopSpecificationCache();

    return specification;
};

/* ---------- delete ---------- */

const deleteSpecification = async (rawId) => {
    const id = parseSpecificationId(rawId);
    const specification = await repo.findById(id);
    if (!specification) {
        throw createError(404, LAPTOP_SPEC_MESSAGES.NOT_FOUND);
    }

    await specification.destroy();
    await clearLaptopSpecificationCache();

    return true;
};

module.exports = {
    listSpecifications,
    getSpecificationById,
    createSpecification,
    updateSpecification,
    deleteSpecification,
};