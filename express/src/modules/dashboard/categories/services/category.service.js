"use strict";

const { sequelize } = require("../../../../../models");
const { getPaginationData } = require("../../../../utils/pagination");
const { uploadImage, deleteImage } = require("../../../../services/upload/upload.service");
const productCache = require("../../products/services/productCache");

const repo = require("../repositories/category.repository");
const {
    clearCategoryCache,
    getCachedCategories,
    setCachedCategories,
} = require("./categoryCache");
const {
    createError,
    normalizeName,
    normalizeDescription,
    normalizeLogo,
    normalizeIsActive,
} = require("../validators/category.validation");
const {
    CATEGORY_MESSAGES,
    CATEGORY_CLOUDINARY_FOLDER,
} = require("../constants/category.constants");

/* ---------- helpers ---------- */

const ensureUniqueName = async (name, transaction, exceptId) => {
    const existing = await repo.findByNameCaseInsensitive(name, {
        transaction,
        exceptId,
    });
    if (existing) {
        throw createError(409, CATEGORY_MESSAGES.NAME_EXISTS);
    }
};

const invalidateCategoryRelatedCaches = async () => {
    await Promise.all([
        clearCategoryCache(),
        productCache.clearProductCache(),
    ]);
};

/* ---------- list / get ---------- */

const listCategories = async ({ page, limit, search, includeProducts }) => {
    const cachedData = await getCachedCategories(
        page,
        limit,
        search,
        includeProducts,
    );
    if (cachedData) {
        return { fromCache: true, ...cachedData };
    }

    const { count, rows: categories } = await repo.findAndCountAll({
        search,
        includeProducts,
        limit,
        offset: (page - 1) * limit,
    });

    const responseData = {
        data: categories,
        pagination: getPaginationData(count, page, limit),
    };

    await setCachedCategories(
        page,
        limit,
        search,
        responseData,
        includeProducts,
    );

    return { fromCache: false, ...responseData };
};

const getCategoryById = async (id) => {
    const category = await repo.findByIdWithProducts(id);
    if (!category) return null;
    return category;
};

/* ---------- create ---------- */

const createCategory = async ({ body, file }) => {
    const name = normalizeName(body?.name);
    const description = normalizeDescription(body?.description, null);
    const isActive = normalizeIsActive(body?.isActive, true);
    let logo = null;
    let uploadedImage = null;

    if (file) {
        uploadedImage = await uploadImage(file, CATEGORY_CLOUDINARY_FOLDER);
        logo = uploadedImage.secure_url;
    }

    const transaction = await sequelize.transaction();

    try {
        await ensureUniqueName(name, transaction);
        const category = await repo.createCategory(
            { name, description, isActive, logo },
            { transaction },
        );
        await transaction.commit();

        await invalidateCategoryRelatedCaches();

        return category;
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        if (uploadedImage?.public_id) {
            try {
                await deleteImage(uploadedImage.public_id);
            } catch (cleanupError) {
                console.error(
                    "New category logo cleanup error:",
                    cleanupError.message,
                );
            }
        }
        throw error;
    }
};

/* ---------- update ---------- */

const updateCategory = async ({ id, body, file }) => {
    const name = body?.name === undefined ? undefined : normalizeName(body.name);
    const description =
        body?.description === undefined
            ? undefined
            : normalizeDescription(body.description);
    const isActive =
        body?.isActive === undefined
            ? undefined
            : normalizeIsActive(body.isActive);
    const logo = file ? undefined : normalizeLogo(body?.logo);

    if (
        name === undefined &&
        description === undefined &&
        isActive === undefined &&
        logo === undefined &&
        !file
    ) {
        throw createError(400, CATEGORY_MESSAGES.NO_UPDATE_FIELDS);
    }

    let uploadedImage = null;
    if (file) {
        uploadedImage = await uploadImage(file, CATEGORY_CLOUDINARY_FOLDER);
    }

    const transaction = await sequelize.transaction();

    try {
        const category = await repo.findById(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!category) {
            throw createError(404, CATEGORY_MESSAGES.NOT_FOUND);
        }

        if (name !== undefined) {
            await ensureUniqueName(name, transaction, category.id);
        }

        await category.update(
            {
                ...(name !== undefined && { name }),
                ...(description !== undefined && { description }),
                ...(isActive !== undefined && { isActive }),
                ...(file && { logo: normalizeLogo(uploadedImage.secure_url) }),
                ...(!file && logo !== undefined && { logo }),
            },
            { transaction },
        );
        await transaction.commit();

        await invalidateCategoryRelatedCaches();

        return category;
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        if (uploadedImage?.public_id) {
            try {
                await deleteImage(uploadedImage.public_id);
            } catch (cleanupError) {
                console.error(
                    "New category logo cleanup error:",
                    cleanupError.message,
                );
            }
        }
        throw error;
    }
};

/* ---------- delete ---------- */

const deleteCategory = async (id) => {
    const transaction = await sequelize.transaction();

    try {
        const category = await repo.findById(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!category) {
            throw createError(404, CATEGORY_MESSAGES.NOT_FOUND);
        }

        const productCount = await repo.countProductsByCategoryId(id, {
            transaction,
        });
        if (productCount > 0) {
            throw createError(409, CATEGORY_MESSAGES.DELETE_HAS_PRODUCTS);
        }

        await category.destroy({ transaction });
        await transaction.commit();

        await invalidateCategoryRelatedCaches();

        return true;
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        throw error;
    }
};

module.exports = {
    listCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory,
};