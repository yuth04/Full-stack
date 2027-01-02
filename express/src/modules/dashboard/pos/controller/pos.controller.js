
"use strict";

const posService = require("../services/pos.service");
const orderService = require("../../orders/services/order.service");
const {Warehouse} = require("../../../.././../models")
const {
    validateCatalogQuery,
} = require("../validators/pos.validation");

const sendError = (res, error, message) => {
    if (error.statusCode) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }

    if (
        error.name === "SequelizeUniqueConstraintError" ||
        error.name === "SequelizeForeignKeyConstraintError"
    ) {
        return res.status(409).json({
            success: false,
            message:
                "The request conflicts with an existing order or inventory record.",
        });
    }

    console.error(message, error);

    return res.status(500).json({
        success: false,
        message,
    });
};

const listWarehouses = async (_req, res) => {
    try {
        const warehouses = await Warehouse.findAll({
            where: { isActive: true },
            order: [["isDefault", "DESC"], ["name", "ASC"]],
        });
        return res.json({
            success: true,
            message: "POS warehouses fetched successfully.",
            data: warehouses.map((w) => ({
                id: w.id,
                code: w.code,
                name: w.name,
                isDefault: w.isDefault,
                locations: [], // no location tracking for laptop POS
            })),
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const getCatalog = async (req, res) => {
    try {
        const query = validateCatalogQuery(req.query);

        const result = await posService.getCatalog(query);

        return res.status(200).json({
            success: true,
            message: "POS catalog fetched successfully.",
            ...result,
        });
    } catch (error) {
        return sendError(
            res,
            error,
            "Failed to fetch POS catalog."
        );
    }
};

const checkout = async (req, res) => {
    try {
        const result = await orderService.createOrder({
            ...req.body,
            idempotencyKey: req.get("Idempotency-Key"),
            performedById: req.user.id,
            permissions: req.permissions || [],
        });

        return res.status(result.duplicate ? 200 : 201).json({
            success: true,
            message: result.duplicate
                ? "This checkout was already processed."
                : "POS order created successfully.",
            data: result.order,
        });
    } catch (error) {
        return sendError(
            res,
            error,
            "Failed to create POS order."
        );
    }
};

module.exports = {
    listWarehouses,
    getCatalog,
    checkout,
};
