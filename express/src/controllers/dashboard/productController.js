const fs = require("fs");
const path = require("path");
const { Product, ProductVariant, Category, Brand, LaptopSpecification, sequelize } = require("../../../models");
const { getPagination, getPaginationData } = require("../../../utils/pagination");
const productCache = require("../../services/product/productCache");
const { getAvailableStockByProductIds } = require("../../services/inventory/inventoryService");
const { clearBrandCache } = require("../../services/brand/brandCache");
const { clearCategoryCache } = require("../../services/category/categoryCache");
const {
    parseVariantPayload,
    synchronizeProductVariants,
} = require("../../services/product/productVariant.service");
const {
    clearProductVariantCache,
} = require("../../services/product/productVariantCache");
const {
    uploadImage,
    deleteImage,
} = require("../../services/upload/upload.service");

const MAX_DATABASE_ID = 2_147_483_647;

// Helper for safe ID parsing
const parseId = (value) => {
    if (value === undefined || value === null || value === "" || value === "null") return null;
    const num = Number(value);
    return Number.isSafeInteger(num) && num > 0 && num <= MAX_DATABASE_ID ? num : null;
};

// Helper for boolean parsing (handles FormData strings)
const parseBoolean = (value) => value === true || value === "true" || value === 1 || value === "1";

const attachAvailableStock = async (products) => {
    if (!products.length) return products;
    const availableByProduct = await getAvailableStockByProductIds(
        products.map((product) => product.id),
    );
    for (const product of products) {
        product.setDataValue("availableStock", availableByProduct.get(product.id) || 0);
        // REMOVED: delete product.dataValues.qty; (Column no longer exists)
    }
    return products;
};

const redactProductDetails = (product, permissions = []) => {
    const data = typeof product?.toJSON === "function"
        ? product.toJSON()
        : { ...product };

    if (!permissions.includes("product_variant.read")) {
        delete data.variants;
    }
    if (!permissions.includes("laptop_specification.read")) {
        delete data.laptopSpecification;
    }
    // REMOVED: delete data.qty; (Column no longer exists)
    return data;
};

const redactProductList = (responseData, permissions) => ({
    ...responseData,
    data: (responseData.data || []).map((product) =>
        redactProductDetails(product, permissions),
    ),
});

// Get All
const getProducts = async (req, res) => {
    try {
        const { page, limit, offset } = getPagination(req);
        const categoryFilter = parseId(req.query.categoryId);
        const brandFilter = parseId(req.query.brandId);

        if (req.query.categoryId && categoryFilter === null) {
            return res.status(400).json({ success: false, message: "Invalid category ID." });
        }
        if (req.query.brandId && brandFilter === null) {
            return res.status(400).json({ success: false, message: "Invalid brand ID." });
        }

        const filters = {
            categoryId: categoryFilter,
            brandId: brandFilter,
        };

        // 1. Check Cache
        const cachedData = await productCache.getCachedProducts(page, limit, filters);
        if (cachedData) {
            return res.status(200).json({
                success: true,
                message: "Get products successful (cache).",
                ...redactProductList(cachedData, req.permissions),
            });
        }

        // 2. Fetch from Database
        const where = {};
        if (filters.categoryId !== null) where.categoryId = filters.categoryId;
        if (filters.brandId !== null) where.brandId = filters.brandId;

        const { count, rows: products } = await Product.findAndCountAll({
            where,
            distinct: true,
            limit,
            offset,
            order: [
                ["createdAt", "DESC"],
                ["id", "DESC"],
            ],
            attributes: {
                // REMOVED: "qty" from exclude
                exclude: ["categoryId", "brandId"],
            },
            include: [
                {
                    model: Category,
                    as: "category",
                    attributes: ["id", "name"],
                },
                {
                    model: Brand,
                    as: "brand",
                    attributes: ["id", "name"],
                },
                {
                    model: ProductVariant,
                    as: "variants",
                    attributes: ["id", "productId", "variantName", "sku", "sellingPrice", "isActive"],
                },
                {
                    model: LaptopSpecification,
                    as: "laptopSpecification",
                    attributes: [
                        "id", "processor", "generation", "ram", "storage", "gpu",
                        "displaySize", "resolution", "refreshRate", "battery", "operatingSystem",
                    ],
                },
            ],
        });

        await attachAvailableStock(products);
        const responseData = {
            data: products,
            pagination: getPaginationData(count, page, limit),
        };

        // 3. Save to Cache
        await productCache.setCachedProducts(page, limit, responseData, filters);

        return res.status(200).json({
            success: true,
            message: "Get products successful.",
            ...redactProductList(responseData, req.permissions),
        });
    } catch (error) {
        console.error("getProducts error:", error);
        return res.status(500).json({ success: false, message: "Failed to get products." });
    }
};

// Get One
const getById = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Check Cache
        const cachedProduct = await productCache.getCachedProductById(id);
        if (cachedProduct) {
            return res.status(200).json({
                success: true,
                message: "Get product successful (cache).",
                data: redactProductDetails(cachedProduct, req.permissions),
            });
        }

        // 2. Fetch from DB
        const product = await Product.findByPk(id, {
            // REMOVED: "qty" from exclude
            attributes: { exclude: ['categoryId', 'brandId'] },
            include: [
                { model: Category, as: 'category', attributes: ["id", "name"] },
                { model: Brand, as: 'brand', attributes: ["id", "name"] },
                {
                    model: ProductVariant,
                    as: 'variants',
                    attributes: ['id', 'productId', 'variantName', 'sku', 'costPrice', 'sellingPrice', 'isActive', 'createdAt', 'updatedAt'],
                },
                {
                    model: LaptopSpecification,
                    as: 'laptopSpecification',
                    attributes: ['id', 'processor', 'generation', 'ram', 'storage', 'gpu', 'displaySize', 'resolution', 'refreshRate', 'battery', 'operatingSystem']
                }
            ],
        });

        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found." });
        }

        await attachAvailableStock([product]);

        // 3. Save to Cache
        await productCache.setCachedProductById(id, product);

        return res.status(200).json({
            success: true,
            message: "Get product successful.",
            data: redactProductDetails(product, req.permissions),
        });
    } catch (error) {
        console.error("getById error:", error);
        return res.status(500).json({ success: false, message: "Failed to get product." });
    }
};

// Create
const createProduct = async (req, res) => {
    let transaction;
    let uploadedImage = null;

    try {
        const body = req.body ?? {};
        const { productName, description, price, isActive, brandId, categoryId } = body;
        const variants = parseVariantPayload(body.variants) ?? [];

        if (typeof productName !== "string" || !productName.trim() || price === undefined || price === null || price === "") {
            return res.status(400).json({ success: false, message: "productName and price are required." });
        }

        const numericPrice = Number(price);
        if (!Number.isFinite(numericPrice) || numericPrice < 0 || numericPrice > 99999999.99) {
            return res.status(400).json({ success: false, message: "price must be between 0 and 99,999,999.99." });
        }

        const numericCategoryId = parseId(categoryId);
        if (categoryId && numericCategoryId === null) {
            return res.status(400).json({ success: false, message: "Invalid category ID." });
        }

        const numericBrandId = parseId(brandId);
        if (brandId && numericBrandId === null) {
            return res.status(400).json({ success: false, message: "Invalid brand ID." });
        }

        // Security Fix: Upload to Cloudinary properly
        if (req.file) {
            uploadedImage = await uploadImage(req.file, "vendo/products");
        }

        transaction = await sequelize.transaction();

        if (numericCategoryId !== null) {
            const category = await Category.findByPk(numericCategoryId, { transaction });
            if (!category) {
                await transaction.rollback();
                return res.status(400).json({ success: false, message: "Category not found." });
            }
        }
        if (numericBrandId !== null) {
            const brand = await Brand.findByPk(numericBrandId, { transaction });
            if (!brand) {
                await transaction.rollback();
                return res.status(400).json({ success: false, message: "Brand not found." });
            }
        }

        const product = await Product.create({
            productName: productName.trim(),
            description: description ?? null,
            price: numericPrice,
            isActive: parseBoolean(isActive),
            categoryId: numericCategoryId,
            brandId: numericBrandId,
            image: uploadedImage ? uploadedImage.secure_url : null,
            imagePublicId: uploadedImage ? uploadedImage.public_id : null,
        }, { transaction });

        const savedVariants = await synchronizeProductVariants(product.id, variants, transaction);
        await transaction.commit();

        product.setDataValue(
            "variants",
            (req.permissions || []).includes("product_variant.read") ? savedVariants : undefined,
        );
        product.setDataValue("availableStock", 0);

        // Performance Fix: Removed unnecessary brand/category cache clearing
        await Promise.all([
            productCache.clearProductCache(),
            clearProductVariantCache(),
        ]);

        return res.status(201).json({
            success: true,
            message: "Product created successfully.",
            data: redactProductDetails(product, req.permissions),
        });
    } catch (error) {
        if (transaction && !transaction.finished) await transaction.rollback();

        // Cleanup orphaned image on failure
        if (uploadedImage?.public_id) {
            try { await deleteImage(uploadedImage.public_id); } catch (e) { console.error(e); }
        }

        if (error.statusCode) {
            return res.status(error.statusCode).json({ success: false, message: error.message });
        }
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ success: false, message: "A variant SKU must be unique." });
        }
        if (error.name === "SequelizeForeignKeyConstraintError") {
            return res.status(409).json({ success: false, message: "The selected category or brand is no longer available." });
        }
        console.error("createProduct error:", error);
        return res.status(500).json({ success: false, message: "Failed to create product." });
    }
};

const updateProduct = async (req, res) => {
    let uploadedImage = null;
    let transaction = null;
    let oldImagePublicId = null;

    try {
        const id = parseId(req.params.id);
        if (id === null) {
            return res.status(400).json({ success: false, message: "Invalid product ID." });
        }

        const body = req.body ?? {};
        const variants = parseVariantPayload(body.variants);
        const product = await Product.findByPk(id);

        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found." });
        }

        const { productName, description, price, isActive, categoryId, brandId } = body;
        const updates = {};

        if (productName !== undefined) {
            if (typeof productName !== "string" || !productName.trim()) {
                return res.status(400).json({ success: false, message: "productName cannot be empty." });
            }
            updates.productName = productName.trim();
        }

        if (description !== undefined) {
            updates.description = description;
        }

        if (price !== undefined) {
            const numericPrice = Number(price);
            if (price === "" || !Number.isFinite(numericPrice) || numericPrice < 0 || numericPrice > 99999999.99) {
                return res.status(400).json({ success: false, message: "price must be between 0 and 99,999,999.99." });
            }
            updates.price = numericPrice;
        }

        if (isActive !== undefined) {
            updates.isActive = parseBoolean(isActive);
        }

        if (categoryId !== undefined) {
            if (categoryId === "" || categoryId === null || categoryId === "null") {
                updates.categoryId = null;
            } else {
                const numericCategoryId = parseId(categoryId);
                if (numericCategoryId === null) {
                    return res.status(400).json({ success: false, message: "Invalid category ID." });
                }
                const category = await Category.findByPk(numericCategoryId);
                if (!category) {
                    return res.status(400).json({ success: false, message: "Category not found." });
                }
                updates.categoryId = category.id;
            }
        }

        if (brandId !== undefined) {
            if (brandId === "" || brandId === null || brandId === "null") {
                updates.brandId = null;
            } else {
                const numericBrandId = parseId(brandId);
                if (numericBrandId === null) {
                    return res.status(400).json({ success: false, message: "Invalid brand ID." });
                }
                const brand = await Brand.findByPk(numericBrandId);
                if (!brand) {
                    return res.status(400).json({ success: false, message: "Brand not found." });
                }
                updates.brandId = brand.id;
            }
        }

        // Handle Cloudinary image replacement
        if (req.file) {
            uploadedImage = await uploadImage(req.file, "vendo/products");
            updates.image = uploadedImage.secure_url;
            updates.imagePublicId = uploadedImage.public_id;
        } else if (body.removeImage === "true" || body.removeImage === true) {
            updates.image = null;
            updates.imagePublicId = null;
        }

        transaction = await sequelize.transaction();
        const currentProduct = await Product.findByPk(id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!currentProduct) {
            const error = new Error("Product not found.");
            error.statusCode = 404;
            throw error;
        }

        oldImagePublicId = currentProduct.imagePublicId;
        await currentProduct.update(updates, { transaction });

        const savedVariants = variants === undefined
            ? await ProductVariant.findAll({ where: { productId: id }, order: [["createdAt", "ASC"], ["id", "ASC"]], transaction })
            : await synchronizeProductVariants(id, variants, transaction);

        await transaction.commit();

        currentProduct.setDataValue(
            "variants",
            (req.permissions || []).includes("product_variant.read") ? savedVariants : undefined,
        );

        const currentStock = await getAvailableStockByProductIds([currentProduct.id]);
        currentProduct.setDataValue("availableStock", currentStock.get(currentProduct.id) || 0);

        // Delete old Cloudinary image after successful database update
        if (oldImagePublicId && (req.file || updates.image === null)) {
            try {
                await deleteImage(oldImagePublicId);
            } catch (error) {
                console.error("Old Cloudinary image delete error:", error.message);
            }
        }

        // Performance Fix: Removed unnecessary brand/category cache clearing
        await Promise.all([
            productCache.clearProductCache(id),
            clearProductVariantCache(),
        ]);

        return res.status(200).json({
            success: true,
            message: "Product updated successfully.",
            data: redactProductDetails(currentProduct, req.permissions),
        });
    } catch (error) {
        if (transaction && !transaction.finished) await transaction.rollback();

        if (uploadedImage?.public_id) {
            try { await deleteImage(uploadedImage.public_id); } catch (e) { console.error(e); }
        }

        if (error.statusCode) {
            return res.status(error.statusCode).json({ success: false, message: error.message });
        }
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ success: false, message: "A variant SKU must be unique." });
        }
        if (error.name === "SequelizeForeignKeyConstraintError") {
            return res.status(409).json({ success: false, message: "A selected category or brand is no longer available, or a variant is referenced by other records." });
        }

        console.error("updateProduct error:", error);
        return res.status(500).json({ success: false, message: "Failed to update product." });
    }
};

// Delete
const deleteProduct = async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (id === null) {
            return res.status(400).json({ success: false, message: "Invalid product ID." });
        }

        const product = await Product.findByPk(id);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found." });
        }

        // Security Fix: Use Cloudinary delete instead of fs.unlink
        if (product.imagePublicId) {
            try {
                await deleteImage(product.imagePublicId);
            } catch (err) {
                console.error("Image delete error:", err.message);
            }
        }

        await product.destroy();

        await Promise.all([
            productCache.clearProductCache(id),
        ]);

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully.",
        });
    } catch (error) {
        if (error.name === "SequelizeForeignKeyConstraintError") {
            return res.status(409).json({ success: false, message: "This product is used in other records. Deactivate it instead of deleting." });
        }
        console.error("deleteProduct error:", error);
        return res.status(500).json({ success: false, message: "Failed to delete product." });
    }
};

module.exports = {
    getProducts,
    getById,
    createProduct,
    updateProduct,
    deleteProduct,
};