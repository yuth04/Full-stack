"use strict";

const { sequelize } = require("../../../../../models");
const { getPaginationData } = require("../../../../utils/pagination");
const { uploadImage, deleteImage } = require("../../../../services/upload/upload.service");
const productCache = require("../../products/services/productCache");

const repo = require("../repositories/brand.repository");
const {
    clearBrandCache,
    getCachedBrands,
    setCachedBrands,
} = require("./brandCache");
const {
    createError,
    normalizeName,
    normalizeLogo,
    normalizeIsActive,
    createSlug,
} = require("../validators/brand.validation");
const {
    BRAND_MESSAGES,
    BRAND_CLOUDINARY_FOLDER,
} = require("../constants/brand.constants");

/* ---------- helpers ---------- */

const findAvailableSlug = async (name, transaction, exceptId) => {
    const baseSlug = createSlug(name);

    for (let suffix = 1; suffix <= 10000; suffix += 1) {
        const slug = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`;
        const existing = await repo.findOneBySlug(slug, { transaction });

        if (!existing || existing.id === exceptId) return slug;
    }

    throw createError(409, BRAND_MESSAGES.SLUG_FAILED);
};

const ensureUniqueName = async (name, transaction, exceptId) => {
    const existing = await repo.findOneByName(name, { transaction });

    if (existing && existing.id !== exceptId) {
        throw createError(409, BRAND_MESSAGES.NAME_EXISTS);
    }
};

const invalidateBrandRelatedCaches = async () => {
    await Promise.all([
        clearBrandCache(),
        productCache.clearProductCache(),
    ]);
};

/* ---------- list / get ---------- */

const listBrands = async ({ page, limit, search, includeProducts }) => {
    const cachedData = await getCachedBrands(
        page,
        limit,
        search,
        includeProducts,
    );
    if (cachedData) {
        return { fromCache: true, ...cachedData };
    }

    const { count, rows: brands } = await repo.findAndCountAll({
        search,
        includeProducts,
        limit,
        offset: (page - 1) * limit,
    });

    const responseData = {
        data: brands,
        pagination: getPaginationData(count, page, limit),
    };

    await setCachedBrands(
        page,
        limit,
        search,
        responseData,
        includeProducts,
    );

    return { fromCache: false, ...responseData };
};

const getBrandById = async (id) => {
    const brand = await repo.findByIdWithProducts(id);
    if (!brand) return null;
    return brand;
};

/* ---------- create ---------- */

const createBrand = async ({ body, file }) => {
    const name = normalizeName(body?.name);
    const isActive = normalizeIsActive(body?.isActive, true);
    let logo = normalizeLogo(body?.logo);
    let uploadedImage = null;

    if (file) {
        uploadedImage = await uploadImage(file, BRAND_CLOUDINARY_FOLDER);
        logo = normalizeLogo(uploadedImage.secure_url);
    }

    const transaction = await sequelize.transaction();

    try {
        await ensureUniqueName(name, transaction);
        const slug = await findAvailableSlug(name, transaction);
        const brand = await repo.createBrand(
            { name, slug, logo: logo ?? null, isActive },
            { transaction },
        );
        await transaction.commit();

        await invalidateBrandRelatedCaches();

        return brand;
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        if (uploadedImage?.public_id) {
            try {
                await deleteImage(uploadedImage.public_id);
            } catch (cleanupError) {
                console.error(
                    "New brand logo cleanup error:",
                    cleanupError.message,
                );
            }
        }
        throw error;
    }
};

/* ---------- update ---------- */

const updateBrand = async ({ id, body, file }) => {
    const name = body?.name === undefined ? undefined : normalizeName(body.name);
    const logo = file ? undefined : normalizeLogo(body?.logo);
    const isActive =
        body?.isActive === undefined
            ? undefined
            : normalizeIsActive(body.isActive);

    if (
        name === undefined &&
        logo === undefined &&
        isActive === undefined &&
        !file
    ) {
        throw createError(400, BRAND_MESSAGES.NO_UPDATE_FIELDS);
    }

    let uploadedImage = null;
    if (file) {
        uploadedImage = await uploadImage(file, BRAND_CLOUDINARY_FOLDER);
    }

    const transaction = await sequelize.transaction();

    try {
        const brand = await repo.findById(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!brand) {
            throw createError(404, BRAND_MESSAGES.NOT_FOUND);
        }

        const updates = {};
        if (name !== undefined) {
            await ensureUniqueName(name, transaction, brand.id);
            updates.name = name;
            updates.slug = await findAvailableSlug(name, transaction, brand.id);
        }
        if (file) {
            updates.logo = normalizeLogo(uploadedImage.secure_url);
        } else if (logo !== undefined) {
            updates.logo = logo;
        }
        if (isActive !== undefined) updates.isActive = isActive;

        await brand.update(updates, { transaction });
        await transaction.commit();

        await invalidateBrandRelatedCaches();

        return brand;
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        if (uploadedImage?.public_id) {
            try {
                await deleteImage(uploadedImage.public_id);
            } catch (cleanupError) {
                console.error(
                    "New brand logo cleanup error:",
                    cleanupError.message,
                );
            }
        }
        throw error;
    }
};

/* ---------- delete ---------- */

const deleteBrand = async (id) => {
    const transaction = await sequelize.transaction();

    try {
        const brand = await repo.findById(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!brand) {
            throw createError(404, BRAND_MESSAGES.NOT_FOUND);
        }

        const productCount = await repo.countProductsByBrandId(id, { transaction });
        if (productCount > 0) {
            throw createError(409, BRAND_MESSAGES.DELETE_HAS_PRODUCTS);
        }

        await brand.destroy({ transaction });
        await transaction.commit();

        await invalidateBrandRelatedCaches();

        return true;
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        throw error;
    }
};

module.exports = {
    listBrands,
    getBrandById,
    createBrand,
    updateBrand,
    deleteBrand,
};