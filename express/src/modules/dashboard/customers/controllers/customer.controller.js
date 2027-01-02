"use strict";

const customerService = require("../services/customer.service");
const { getPaginationData } = require("../../../../utils/pagination");

async function list(req, res, next) {
    try {
        const result = await customerService.listCustomers(req.query);
        const pagination = getPaginationData(
            result.total,
            result.page,
            result.limit
        );

        return res.status(200).json({
            success: true,
            message: "Customer retrieved successfully",
            data: result.items,
            pagination,
        });
    } catch (err) {
        return next(err);
    }
}

async function getById(req, res, next) {
    try {
        const customer = await customerService.getCustomerById(Number(req.params.id));
        return res.status(200).json({
            success: true,
            message: "Customer retrieved successfully",
            data: customer
        });
    } catch (err) {
        return next(err);
    }
}

async function updateActiveStatus(req, res, next) {
    try {
        const customer = await customerService.setCustomerActiveStatus(
            Number(req.params.id),
            req.body.isActive
        );
        return res.status(200).json({
            success: true,
            message: "Customer status updated successfully",
            data: customer
        });
    } catch (err) {
        return next(err);
    }
}

module.exports = {
    list,
    getById,
    updateActiveStatus,
};