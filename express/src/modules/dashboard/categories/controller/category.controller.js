"use strict";

const { getPagination } = require("../../../../utils/pagination");
const categoryService = require("../../categories/services/category.service");
const {
    getPositiveId,
    validateSearch,
} = require("../../categories/validators/category.validation");
const { CATEGORY_MESSAGES } = require("../constants/category.constants");

const respondWithError = (res, error, fallbackMessage) => {
    if (error.statusCode) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }

    if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({
            success: false,
            message: CATEGORY_MESSAGES.UNIQUE_CONFLICT,
        });
    }

    if (error.name === "SequelizeForeignKeyConstraintError") {
        return res.status(409).json({
            success: false,
            message: CATEGORY_MESSAGES.FK_CONFLICT,
        });
    }

    console.error(fallbackMessage, error);
    return res.status(500).json({ success: false, message: fallbackMessage });
};

const getCategories = async (req, res) => {
    try {
        const { page, limit } = getPagination(req);
        const search = validateSearch(String(req.query.search ?? "").trim());
        const includeProducts = req.query.includeProducts !== "false";

        const result = await categoryService.listCategories({
            page,
            limit,
            search,
            includeProducts,
        });

        const { fromCache, ...payload } = result;
        return res.status(200).json({
            success: true,
            message: fromCache
                ? CATEGORY_MESSAGES.LIST_CACHE_SUCCESS
                : CATEGORY_MESSAGES.LIST_SUCCESS,
            ...payload,
        });
    } catch (error) {
        return respondWithError(res, error, CATEGORY_MESSAGES.FAILED_LIST);
    }
};

const getById = async (req, res) => {
    try {
        const id = getPositiveId(req.params.id);
        if (!id) {
            return res
                .status(400)
                .json({ success: false, message: CATEGORY_MESSAGES.INVALID_ID });
        }

        const category = await categoryService.getCategoryById(id);
        if (!category) {
            return res
                .status(404)
                .json({ success: false, message: CATEGORY_MESSAGES.NOT_FOUND });
        }

        return res.status(200).json({
            success: true,
            message: CATEGORY_MESSAGES.GET_SUCCESS,
            data: category,
        });
    } catch (error) {
        return respondWithError(res, error, CATEGORY_MESSAGES.FAILED_GET);
    }
};

const createCategory = async (req, res) => {
    try {
        const category = await categoryService.createCategory({
            body: req.body ?? {},
            file: req.file,
        });

        return res.status(201).json({
            success: true,
            message: CATEGORY_MESSAGES.CREATE_SUCCESS,
            data: category,
        });
    } catch (error) {
        return respondWithError(res, error, CATEGORY_MESSAGES.FAILED_CREATE);
    }
};

const updateCategory = async (req, res) => {
    try {
        const id = getPositiveId(req.params.id);
        if (!id) {
            return res
                .status(400)
                .json({ success: false, message: CATEGORY_MESSAGES.INVALID_ID });
        }

        const category = await categoryService.updateCategory({
            id,
            body: req.body ?? {},
            file: req.file,
        });

        return res.status(200).json({
            success: true,
            message: CATEGORY_MESSAGES.UPDATE_SUCCESS,
            data: category,
        });
    } catch (error) {
        return respondWithError(res, error, CATEGORY_MESSAGES.FAILED_UPDATE);
    }
};

const deleteCategory = async (req, res) => {
    try {
        const id = getPositiveId(req.params.id);
        if (!id) {
            return res
                .status(400)
                .json({ success: false, message: CATEGORY_MESSAGES.INVALID_ID });
        }

        await categoryService.deleteCategory(id);

        return res.status(200).json({
            success: true,
            message: CATEGORY_MESSAGES.DELETE_SUCCESS,
            data: null,
        });
    } catch (error) {
        return respondWithError(res, error, CATEGORY_MESSAGES.FAILED_DELETE);
    }
};

module.exports = {
    getCategories,
    getById,
    createCategory,
    updateCategory,
    deleteCategory,
};