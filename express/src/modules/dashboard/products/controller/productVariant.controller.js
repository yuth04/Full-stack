"use strict";

const variantRepo = require("../repositories/productVariant.repository");
const productRepo = require("../repositories/product.repository");
const productCache = require("../services/productCache");
const { clearProductVariantCache } = require("../services/productVariantCache");
const {
    parseVariantPayload,
    validateVariantPayload,
} = require("../validators/productVariant.validation");
const { parseId, parseBoolean } = require("../validators/product.validation");

const getAllProductVariants = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(
            100,
            Math.max(1, Number(req.query.limit) || 10)
        );

        const search = String(req.query.search || "").trim();

        let isActive;

        if (req.query.isActive !== undefined) {
            if (!["true", "false"].includes(req.query.isActive)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid isActive parameter.",
                });
            }

            isActive = req.query.isActive === "true";
        }

        const result = await variantRepo.findAll({
            page,
            limit,
            search,
            isActive,
        });

        return res.status(200).json({
            success: true,
            message: "Get product variants successful.",
            data: result.rows,
            pagination: {
                total: result.count,
                page,
                limit,
                totalPages: Math.ceil(result.count / limit),
            },
        });
    } catch (error) {
        console.error("getAllProductVariants error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to get product variants.",
        });
    }
};

const getProductVariantsByProduct = async (req, res) => {
    try {
        const productId = parseId(req.params.productId);
        if (productId === null) {
            return res.status(400).json({ success: false, message: "Invalid product ID." });
        }

        const product = await productRepo.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found." });
        }

        const variants = await variantRepo.findByProductId(productId);
        return res.status(200).json({
            success: true,
            message: "Get product variants successful.",
            data: variants,
        });
    } catch (error) {
        console.error("getProductVariantsByProduct error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Failed to get product variants." });
    }
};

const getProductVariantById = async (req, res) => {
    try {
        const productId = parseId(req.params.productId);
        const id = parseId(req.params.id);
        if (productId === null || id === null) {
            return res.status(400).json({ success: false, message: "Invalid ID." });
        }

        const variant = await variantRepo.findOneByProduct(productId, id);
        if (!variant) {
            return res.status(404).json({ success: false, message: "Product variant not found." });
        }

        return res.status(200).json({
            success: true,
            message: "Get product variant successful.",
            data: variant,
        });
    } catch (error) {
        console.error("getProductVariantById error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Failed to get product variant." });
    }
};

const createProductVariant = async (req, res) => {
    try {
        const productId = parseId(req.params.productId);
        if (productId === null) {
            return res.status(400).json({ success: false, message: "Invalid product ID." });
        }

        const product = await productRepo.findById(productId);
        if (!product) {
            return res.status(404).json({ success: false, message: "Product not found." });
        }

        const body = req.body ?? {};
        const errors = validateVariantPayload(body);
        if (errors.length) {
            return res.status(400).json({ success: false, message: errors[0] });
        }

        const created = await variantRepo.createVariant({
            productId,
            variantName: body.variantName.trim(),
            sku: body.sku ? String(body.sku).trim() : null,
            costPrice: body.costPrice !== undefined ? Number(body.costPrice) : null,
            sellingPrice: body.sellingPrice !== undefined ? Number(body.sellingPrice) : null,
            isActive: body.isActive !== undefined ? parseBoolean(body.isActive) : true,
        });

        await Promise.all([
            productCache.clearProductCache(productId),
            clearProductVariantCache(),
        ]);

        return res.status(201).json({
            success: true,
            message: "Product variant created successfully.",
            data: created,
        });
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res
                .status(409)
                .json({ success: false, message: "A variant SKU must be unique." });
        }
        console.error("createProductVariant error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Failed to create product variant." });
    }
};

const updateProductVariant = async (req, res) => {
    try {
        const productId = parseId(req.params.productId);
        const id = parseId(req.params.id);
        if (productId === null || id === null) {
            return res.status(400).json({ success: false, message: "Invalid ID." });
        }

        const variant = await variantRepo.findOneByProduct(productId, id);
        if (!variant) {
            return res.status(404).json({ success: false, message: "Product variant not found." });
        }

        const body = req.body ?? {};
        const errors = validateVariantPayload({ ...variant.toJSON(), ...body });
        if (errors.length) {
            return res.status(400).json({ success: false, message: errors[0] });
        }

        await variantRepo.updateVariant(variant, {
            variantName: body.variantName !== undefined ? body.variantName.trim() : variant.variantName,
            sku: body.sku !== undefined ? String(body.sku).trim() : variant.sku,
            costPrice: body.costPrice !== undefined ? Number(body.costPrice) : variant.costPrice,
            sellingPrice:
                body.sellingPrice !== undefined
                    ? Number(body.sellingPrice)
                    : variant.sellingPrice,
            isActive:
                body.isActive !== undefined
                    ? parseBoolean(body.isActive)
                    : variant.isActive,
        });

        await Promise.all([
            productCache.clearProductCache(productId),
            clearProductVariantCache(),
        ]);

        return res.status(200).json({
            success: true,
            message: "Product variant updated successfully.",
            data: variant,
        });
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res
                .status(409)
                .json({ success: false, message: "A variant SKU must be unique." });
        }
        console.error("updateProductVariant error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Failed to update product variant." });
    }
};

const deleteProductVariant = async (req, res) => {
    try {
        const productId = parseId(req.params.productId);
        const id = parseId(req.params.id);
        if (productId === null || id === null) {
            return res.status(400).json({ success: false, message: "Invalid ID." });
        }

        const variant = await variantRepo.findOneByProduct(productId, id);
        if (!variant) {
            return res.status(404).json({ success: false, message: "Product variant not found." });
        }

        await variantRepo.deleteVariant(variant);

        await Promise.all([
            productCache.clearProductCache(productId),
            clearProductVariantCache(),
        ]);

        return res.status(200).json({
            success: true,
            message: "Product variant deleted successfully.",
        });
    } catch (error) {
        if (error.name === "SequelizeForeignKeyConstraintError") {
            return res.status(409).json({
                success: false,
                message: "This variant is referenced by other records.",
            });
        }
        console.error("deleteProductVariant error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Failed to delete product variant." });
    }
};

module.exports = {
    getAllProductVariants,
    getProductVariantsByProduct,
    getProductVariantById,
    createProductVariant,
    updateProductVariant,
    deleteProductVariant,
};