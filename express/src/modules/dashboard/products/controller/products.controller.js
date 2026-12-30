"use strict";

const { getPagination } = require("../../../../utils/pagination");
const productService = require("../services/product.service");
const {
    parseId,
    validateCreateProduct,
    validateUpdateProduct,
} = require("../validators/product.validation");
const { PRODUCT_MESSAGES } = require("../constants/product.constants");

const getProducts = async (req, res) => {
    try {
        const { page, limit, offset } = getPagination(req);
        const categoryFilter = req.query.categoryId
            ? parseId(req.query.categoryId)
            : null;
        const brandFilter = req.query.brandId
            ? parseId(req.query.brandId)
            : null;

        if (req.query.categoryId && categoryFilter === null) {
            return res
                .status(400)
                .json({ success: false, message: PRODUCT_MESSAGES.INVALID_CATEGORY_ID });
        }
        if (req.query.brandId && brandFilter === null) {
            return res
                .status(400)
                .json({ success: false, message: PRODUCT_MESSAGES.INVALID_BRAND_ID });
        }

        const result = await productService.listProducts({
            page,
            limit,
            offset,
            categoryId: categoryFilter,
            brandId: brandFilter,
            permissions: req.permissions || [],
        });

        const { fromCache, ...payload } = result;
        return res.status(200).json({
            success: true,
            message: fromCache
                ? PRODUCT_MESSAGES.LIST_CACHE_SUCCESS
                : PRODUCT_MESSAGES.LIST_SUCCESS,
            ...payload,
        });
    } catch (error) {
        console.error("getProducts error:", error);
        return res.status(500).json({
            success: false,
            message: PRODUCT_MESSAGES.FAILED_LIST,
        });
    }
};

const getById = async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (id === null) {
            return res
                .status(400)
                .json({ success: false, message: PRODUCT_MESSAGES.INVALID_ID });
        }

        const result = await productService.getProductById(
            id,
            req.permissions || [],
        );
        if (!result) {
            return res
                .status(404)
                .json({ success: false, message: PRODUCT_MESSAGES.NOT_FOUND });
        }

        return res.status(200).json({
            success: true,
            message: result.fromCache
                ? PRODUCT_MESSAGES.GET_CACHE_SUCCESS
                : PRODUCT_MESSAGES.GET_SUCCESS,
            data: result.data,
        });
    } catch (error) {
        console.error("getById error:", error);
        return res.status(500).json({
            success: false,
            message: PRODUCT_MESSAGES.FAILED_GET,
        });
    }
};

const createProduct = async (req, res) => {
    try {
        const body = req.body ?? {};
        const errors = validateCreateProduct(body);
        if (errors.length) {
            return res.status(400).json({ success: false, message: errors[0] });
        }

        const data = await productService.createProduct({
            body,
            file: req.file,
            permissions: req.permissions || [],
        });

        return res.status(201).json({
            success: true,
            message: PRODUCT_MESSAGES.CREATE_SUCCESS,
            data,
        });
    } catch (error) {
        if (error.statusCode) {
            return res
                .status(error.statusCode)
                .json({ success: false, message: error.message });
        }
        if (error.name === "SequelizeUniqueConstraintError") {
            return res
                .status(409)
                .json({ success: false, message: PRODUCT_MESSAGES.SKU_UNIQUE });
        }
        if (error.name === "SequelizeForeignKeyConstraintError") {
            return res
                .status(409)
                .json({ success: false, message: PRODUCT_MESSAGES.FK_CREATE });
        }
        console.error("createProduct error:", error);
        return res
            .status(500)
            .json({ success: false, message: PRODUCT_MESSAGES.FAILED_CREATE });
    }
};

const updateProduct = async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (id === null) {
            return res
                .status(400)
                .json({ success: false, message: PRODUCT_MESSAGES.INVALID_ID });
        }

        const body = req.body ?? {};
        const errors = validateUpdateProduct(body);
        if (errors.length) {
            return res.status(400).json({ success: false, message: errors[0] });
        }

        const data = await productService.updateProduct({
            id,
            body,
            file: req.file,
            permissions: req.permissions || [],
        });

        if (!data) {
            return res
                .status(404)
                .json({ success: false, message: PRODUCT_MESSAGES.NOT_FOUND });
        }

        return res.status(200).json({
            success: true,
            message: PRODUCT_MESSAGES.UPDATE_SUCCESS,
            data,
        });
    } catch (error) {
        if (error.statusCode) {
            return res
                .status(error.statusCode)
                .json({ success: false, message: error.message });
        }
        if (error.name === "SequelizeUniqueConstraintError") {
            return res
                .status(409)
                .json({ success: false, message: PRODUCT_MESSAGES.SKU_UNIQUE });
        }
        if (error.name === "SequelizeForeignKeyConstraintError") {
            return res
                .status(409)
                .json({ success: false, message: PRODUCT_MESSAGES.FK_UPDATE });
        }
        console.error("updateProduct error:", error);
        return res
            .status(500)
            .json({ success: false, message: PRODUCT_MESSAGES.FAILED_UPDATE });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (id === null) {
            return res
                .status(400)
                .json({ success: false, message: PRODUCT_MESSAGES.INVALID_ID });
        }

        const deleted = await productService.deleteProduct(id);
        if (!deleted) {
            return res
                .status(404)
                .json({ success: false, message: PRODUCT_MESSAGES.NOT_FOUND });
        }

        return res.status(200).json({
            success: true,
            message: PRODUCT_MESSAGES.DELETE_SUCCESS,
        });
    } catch (error) {
        if (error.name === "SequelizeForeignKeyConstraintError") {
            return res
                .status(409)
                .json({ success: false, message: PRODUCT_MESSAGES.FK_DELETE });
        }
        console.error("deleteProduct error:", error);
        return res
            .status(500)
            .json({ success: false, message: PRODUCT_MESSAGES.FAILED_DELETE });
    }
};

module.exports = {
    getProducts,
    getById,
    createProduct,
    updateProduct,
    deleteProduct,
};