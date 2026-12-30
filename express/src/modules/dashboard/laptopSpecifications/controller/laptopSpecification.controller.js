"use strict";

const { getPagination } = require("../../../../utils/pagination");
const service = require("../services/laptopSpecification.service");
const { LAPTOP_SPEC_MESSAGES } = require("../constants/laptopSpecification.constants");

const respondWithError = (res, error, fallbackMessage) => {
    if (error.statusCode) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }
    console.error(fallbackMessage, error);
    return res.status(500).json({ success: false, message: fallbackMessage });
};

const getLaptopSpecifications = async (req, res) => {
    try {
        const { page, limit, offset } = getPagination(req);
        const result = await service.listSpecifications({ page, limit, offset });

        const { fromCache, ...payload } = result;
        return res.status(200).json({
            success: true,
            message: fromCache
                ? LAPTOP_SPEC_MESSAGES.LIST_CACHE_SUCCESS
                : LAPTOP_SPEC_MESSAGES.LIST_SUCCESS,
            ...payload,
        });
    } catch (error) {
        return respondWithError(res, error, LAPTOP_SPEC_MESSAGES.FAILED_LIST);
    }
};

const getLaptopSpecificationById = async (req, res) => {
    try {
        const specification = await service.getSpecificationById(req.params.id);
        return res.status(200).json({
            success: true,
            message: LAPTOP_SPEC_MESSAGES.GET_SUCCESS,
            data: specification,
        });
    } catch (error) {
        return respondWithError(res, error, LAPTOP_SPEC_MESSAGES.FAILED_GET);
    }
};

const createLaptopSpecification = async (req, res) => {
    try {
        const specification = await service.createSpecification(req.body ?? {});
        return res.status(201).json({
            success: true,
            message: LAPTOP_SPEC_MESSAGES.CREATE_SUCCESS,
            data: specification,
        });
    } catch (error) {
        return respondWithError(res, error, LAPTOP_SPEC_MESSAGES.FAILED_CREATE);
    }
};

const updateLaptopSpecification = async (req, res) => {
    try {
        const specification = await service.updateSpecification(
            req.params.id,
            req.body ?? {},
        );
        return res.status(200).json({
            success: true,
            message: LAPTOP_SPEC_MESSAGES.UPDATE_SUCCESS,
            data: specification,
        });
    } catch (error) {
        return respondWithError(res, error, LAPTOP_SPEC_MESSAGES.FAILED_UPDATE);
    }
};

const deleteLaptopSpecification = async (req, res) => {
    try {
        await service.deleteSpecification(req.params.id);
        return res.status(200).json({
            success: true,
            message: LAPTOP_SPEC_MESSAGES.DELETE_SUCCESS,
        });
    } catch (error) {
        return respondWithError(res, error, LAPTOP_SPEC_MESSAGES.FAILED_DELETE);
    }
};

module.exports = {
    getLaptopSpecifications,
    getLaptopSpecificationById,
    createLaptopSpecification,
    updateLaptopSpecification,
    deleteLaptopSpecification,
};