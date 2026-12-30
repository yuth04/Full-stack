"use strict";

const { sequelize } = require("../../../../../models");
const { getPaginationData } = require("../../../../utils/pagination");
const {
    getAvailableStockByProductIds,
} = require("../../inventory/services/inventory.service");
const {
    uploadImage,
    deleteImage,
} = require("../../../../services/upload/upload.service");

const repo = require("../repositories/product.repository");
const variantRepo = require("../repositories/productVariant.repository");
const productCache = require("./productCache");
const { clearProductVariantCache } = require("./productVariantCache");
const {
    parseVariantPayload,
    synchronizeProductVariants,
} = require("./productVariant.service");
const {
    parseId,
    parseBoolean,
} = require("../validators/product.validation");
const {
    PRODUCT_MESSAGES,
    PRODUCT_CLOUDINARY_FOLDER,
} = require("../constants/product.constants");

/* ---------- helpers ---------- */

const attachAvailableStock = async (products) => {
    if (!products.length) return products;
    const availableByProduct = await getAvailableStockByProductIds(
        products.map((p) => p.id),
    );
    for (const product of products) {
        product.setDataValue("availableStock", availableByProduct.get(product.id) || 0);
    }
    return products;
};

const redactProductDetails = (product, permissions = []) => {
    const data = typeof product?.toJSON === "function" ? product.toJSON() : { ...product };
    if (!permissions.includes("product_variant.read")) delete data.variants;
    if (!permissions.includes("laptop_specification.read")) delete data.laptopSpecification;
    return data;
};

const redactProductList = (responseData, permissions) => ({
    ...responseData,
    data: (responseData.data || []).map((p) => redactProductDetails(p, permissions)),
});

/* ---------- list / get ---------- */

const listProducts = async ({ page, limit, offset, categoryId, brandId, permissions }) => {
    const filters = { categoryId, brandId };

    const cachedData = await productCache.getCachedProducts(page, limit, filters);
    if (cachedData) {
        return { fromCache: true, ...redactProductList(cachedData, permissions) };
    }

    const where = {};
    if (filters.categoryId !== null) where.categoryId = filters.categoryId;
    if (filters.brandId !== null) where.brandId = filters.brandId;

    const { count, rows: products } = await repo.findAndCountAll({ where, limit, offset });
    await attachAvailableStock(products);

    const responseData = {
        data: products,
        pagination: getPaginationData(count, page, limit),
    };

    await productCache.setCachedProducts(page, limit, responseData, filters);

    return { fromCache: false, ...redactProductList(responseData, permissions) };
};

const getProductById = async (id, permissions) => {
    const cachedProduct = await productCache.getCachedProductById(id);
    if (cachedProduct) {
        return { fromCache: true, data: redactProductDetails(cachedProduct, permissions) };
    }

    const product = await repo.findByIdWithDetails(id);
    if (!product) return null;

    await attachAvailableStock([product]);
    await productCache.setCachedProductById(id, product);

    return { fromCache: false, data: redactProductDetails(product, permissions) };
};

/* ---------- create ---------- */

const createProduct = async ({ body, file, permissions }) => {
    const { productName, description, price, isActive, brandId, categoryId } = body ?? {};
    const variants = parseVariantPayload(body?.variants) ?? [];

    const numericPrice = Number(price);
    const numericCategoryId = parseId(categoryId);
    const numericBrandId = parseId(brandId);

    let uploadedImage = null;
    if (file) uploadedImage = await uploadImage(file, PRODUCT_CLOUDINARY_FOLDER);

    const transaction = await sequelize.transaction();

    try {
        if (numericCategoryId !== null) {
            const category = await repo.findCategoryById(numericCategoryId, { transaction });
            if (!category) {
                const err = new Error(PRODUCT_MESSAGES.CATEGORY_NOT_FOUND);
                err.statusCode = 400;
                throw err;
            }
        }
        if (numericBrandId !== null) {
            const brand = await repo.findBrandById(numericBrandId, { transaction });
            if (!brand) {
                const err = new Error(PRODUCT_MESSAGES.BRAND_NOT_FOUND);
                err.statusCode = 400;
                throw err;
            }
        }

        const product = await repo.createProduct(
            {
                productName: productName.trim(),
                description: description ?? null,
                price: numericPrice,
                isActive: parseBoolean(isActive),
                categoryId: numericCategoryId,
                brandId: numericBrandId,
                image: uploadedImage ? uploadedImage.secure_url : null,
                imagePublicId: uploadedImage ? uploadedImage.public_id : null,
            },
            { transaction },
        );

        const savedVariants = await synchronizeProductVariants(
            product.id,
            variants,
            transaction,
        );
        await transaction.commit();

        product.setDataValue(
            "variants",
            (permissions || []).includes("product_variant.read") ? savedVariants : undefined,
        );
        product.setDataValue("availableStock", 0);

        await Promise.all([
            productCache.clearProductCache(),
            clearProductVariantCache(),
        ]);

        return redactProductDetails(product, permissions);
    } catch (err) {
        if (!transaction.finished) await transaction.rollback();
        if (uploadedImage?.public_id) {
            try {
                await deleteImage(uploadedImage.public_id);
            } catch (e) {
                console.error(e);
            }
        }
        throw err;
    }
};

/* ---------- update ---------- */

const updateProduct = async ({ id, body, file, permissions }) => {
    const variants = parseVariantPayload(body?.variants);

    const existing = await repo.findById(id);
    if (!existing) return null;

    const { productName, description, price, isActive, categoryId, brandId } = body ?? {};
    const updates = {};

    if (productName !== undefined) updates.productName = productName.trim();
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = Number(price);
    if (isActive !== undefined) updates.isActive = parseBoolean(isActive);

    if (categoryId !== undefined) {
        if (categoryId === "" || categoryId === null || categoryId === "null") {
            updates.categoryId = null;
        } else {
            const numericCategoryId = parseId(categoryId);
            const category = await repo.findCategoryById(numericCategoryId);
            if (!category) {
                const err = new Error(PRODUCT_MESSAGES.CATEGORY_NOT_FOUND);
                err.statusCode = 400;
                throw err;
            }
            updates.categoryId = category.id;
        }
    }

    if (brandId !== undefined) {
        if (brandId === "" || brandId === null || brandId === "null") {
            updates.brandId = null;
        } else {
            const numericBrandId = parseId(brandId);
            const brand = await repo.findBrandById(numericBrandId);
            if (!brand) {
                const err = new Error(PRODUCT_MESSAGES.BRAND_NOT_FOUND);
                err.statusCode = 400;
                throw err;
            }
            updates.brandId = brand.id;
        }
    }

    let uploadedImage = null;
    if (file) {
        uploadedImage = await uploadImage(file, PRODUCT_CLOUDINARY_FOLDER);
        updates.image = uploadedImage.secure_url;
        updates.imagePublicId = uploadedImage.public_id;
    } else if (body?.removeImage === "true" || body?.removeImage === true) {
        updates.image = null;
        updates.imagePublicId = null;
    }

    const transaction = await sequelize.transaction();
    let oldImagePublicId = null;

    try {
        const currentProduct = await repo.findById(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!currentProduct) {
            const err = new Error(PRODUCT_MESSAGES.NOT_FOUND);
            err.statusCode = 404;
            throw err;
        }

        oldImagePublicId = currentProduct.imagePublicId;
        await currentProduct.update(updates, { transaction });

        const savedVariants = variants === undefined
            ? await variantRepo.findByProductId(id, { transaction })
            : await synchronizeProductVariants(id, variants, transaction);

        await transaction.commit();

        currentProduct.setDataValue(
            "variants",
            (permissions || []).includes("product_variant.read") ? savedVariants : undefined,
        );

        const currentStock = await getAvailableStockByProductIds([currentProduct.id]);
        currentProduct.setDataValue(
            "availableStock",
            currentStock.get(currentProduct.id) || 0,
        );

        if (oldImagePublicId && (file || updates.image === null)) {
            try {
                await deleteImage(oldImagePublicId);
            } catch (error) {
                console.error("Old Cloudinary image delete error:", error.message);
            }
        }

        await Promise.all([
            productCache.clearProductCache(id),
            clearProductVariantCache(),
        ]);

        return redactProductDetails(currentProduct, permissions);
    } catch (err) {
        if (!transaction.finished) await transaction.rollback();
        if (uploadedImage?.public_id) {
            try {
                await deleteImage(uploadedImage.public_id);
            } catch (e) {
                console.error(e);
            }
        }
        throw err;
    }
};

/* ---------- delete ---------- */

const deleteProduct = async (id) => {
    const product = await repo.findById(id);
    if (!product) return false;

    if (product.imagePublicId) {
        try {
            await deleteImage(product.imagePublicId);
        } catch (err) {
            console.error("Image delete error:", err.message);
        }
    }

    await product.destroy();
    await productCache.clearProductCache(id);
    return true;
};

module.exports = {
    listProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    redactProductDetails,
    redactProductList,
};