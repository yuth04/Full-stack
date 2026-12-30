"use strict";

const { getPagination } = require("../../../../utils/pagination");
const brandService = require("../services/brand.service");
const {
    getPositiveId,
    validateSearch,
} = require("../validators/brand.validation");
const { BRAND_MESSAGES } = require("../constants/brand.constants");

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
            message: BRAND_MESSAGES.UNIQUE_CONFLICT,
        });
    }

    if (error.name === "SequelizeForeignKeyConstraintError") {
        return res.status(409).json({
            success: false,
            message: BRAND_MESSAGES.FK_CONFLICT,
        });
    }

    console.error(fallbackMessage, error);
    return res.status(500).json({ success: false, message: fallbackMessage });
};

const getBrands = async (req, res) => {
    try {
        const { page, limit } = getPagination(req);
        const search = validateSearch(String(req.query.search ?? "").trim());
        const includeProducts = req.query.includeProducts !== "false";

        const result = await brandService.listBrands({
            page,
            limit,
            search,
            includeProducts,
        });

        const { fromCache, ...payload } = result;
        return res.status(200).json({
            success: true,
            message: fromCache
                ? BRAND_MESSAGES.LIST_CACHE_SUCCESS
                : BRAND_MESSAGES.LIST_SUCCESS,
            ...payload,
        });
    } catch (error) {
        return respondWithError(res, error, BRAND_MESSAGES.FAILED_LIST);
    }
};

const getBrandById = async (req, res) => {
    try {
        const id = getPositiveId(req.params.id);
        if (!id) {
            return res
                .status(400)
                .json({ success: false, message: BRAND_MESSAGES.INVALID_ID });
        }

        const brand = await brandService.getBrandById(id);
        if (!brand) {
            return res
                .status(404)
                .json({ success: false, message: BRAND_MESSAGES.NOT_FOUND });
        }

        return res.status(200).json({
            success: true,
            message: BRAND_MESSAGES.GET_SUCCESS,
            data: brand,
        });
    } catch (error) {
        return respondWithError(res, error, BRAND_MESSAGES.FAILED_GET);
    }
};

const createBrand = async (req, res) => {
    try {
        const brand = await brandService.createBrand({
            body: req.body ?? {},
            file: req.file,
        });

        return res.status(201).json({
            success: true,
            message: BRAND_MESSAGES.CREATE_SUCCESS,
            data: brand,
        });
    } catch (error) {
        return respondWithError(res, error, BRAND_MESSAGES.FAILED_CREATE);
    }
};

const updateBrand = async (req, res) => {
    try {
        const id = getPositiveId(req.params.id);
        if (!id) {
            return res
                .status(400)
                .json({ success: false, message: BRAND_MESSAGES.INVALID_ID });
        }

        const brand = await brandService.updateBrand({
            id,
            body: req.body ?? {},
            file: req.file,
        });

        return res.status(200).json({
            success: true,
            message: BRAND_MESSAGES.UPDATE_SUCCESS,
            data: brand,
        });
    } catch (error) {
        return respondWithError(res, error, BRAND_MESSAGES.FAILED_UPDATE);
    }
};

const deleteBrand = async (req, res) => {
    try {
        const id = getPositiveId(req.params.id);
        if (!id) {
            return res
                .status(400)
                .json({ success: false, message: BRAND_MESSAGES.INVALID_ID });
        }

        await brandService.deleteBrand(id);

        return res.status(200).json({
            success: true,
            message: BRAND_MESSAGES.DELETE_SUCCESS,
            data: null,
        });
    } catch (error) {
        return respondWithError(res, error, BRAND_MESSAGES.FAILED_DELETE);
    }
};

module.exports = {
    getBrands,
    getBrandById,
    createBrand,
    updateBrand,
    deleteBrand,
};