"use strict";
const { Op } = require("sequelize");
const { getPagination } = require("../../../../utils/pagination");
const { sequelize } = require("../../../../../models");
const inventoryRepo = require("../repositories/inventory.repository");
const warehouseRepo = require("../repositories/warehouse.repository");
const inventoryService = require("../services/inventory.service");
const {
    normalizeCode,
    normalizeName,
    parseOptionalString,
} = require("../validators/inventory.validation");
const { INVENTORY_MESSAGES } = require("../constants/inventory.constants");

const sendError = (res, error, fallbackMessage) => {
    console.error("Inventory Error:", error.stack || error);

    if (error.statusCode) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }

    return res.status(500).json({
        success: false,
        message: fallbackMessage,
    });
};

/* ---------- Overview ---------- */

const getOverview = async (req, res) => {
    try {
        const warehouseId = req.query.warehouseId ? Number(req.query.warehouseId) : null;
        const balanceWhere = warehouseId ? { warehouseId } : {};
        const ledgerWhere = warehouseId ? { warehouseId } : {};

        const [totals, activeWarehouses, lowStockPositions, recentLedger, postedTransactions] =
            await Promise.all([
                inventoryRepo.findBalanceTotals(balanceWhere),
                warehouseRepo.countActive(),
                inventoryRepo.countLowStock(warehouseId),
                inventoryRepo.findRecentLedger(ledgerWhere, 10),
                inventoryRepo.countPostedTransactions(),
            ]);

        const summary = totals.reduce(
            (value, row) => ({
                onHand: value.onHand + row.quantityOnHand,
                reserved: value.reserved + row.quantityReserved,
                damaged: value.damaged + row.quantityDamaged,
            }),
            { onHand: 0, reserved: 0, damaged: 0 },
        );

        return res.status(200).json({
            success: true,
            message: INVENTORY_MESSAGES.OVERVIEW_SUCCESS,
            data: {
                activeWarehouses,
                quantityOnHand: summary.onHand,
                quantityReserved: summary.reserved,
                quantityDamaged: summary.damaged,
                lowStockPositions,
                postedTransactions,
                recentLedger,
            },
        });
    } catch (error) {
        return sendError(res, error, INVENTORY_MESSAGES.FAILED_OVERVIEW);
    }
};

/* ---------- Balances ---------- */

const getBalances = async (req, res) => {
    try {
        const { page, limit, offset } = getPagination(req);
        const where = {};
        if (req.query.warehouseId) where.warehouseId = Number(req.query.warehouseId);
        if (req.query.productId) where.productId = Number(req.query.productId);

        if (req.query.search) {
            const search = String(req.query.search).trim();
            if (search) {
                const productIds = await inventoryRepo.searchProductIdsByName(search);
                where.productId = productIds.length ? { [Op.in]: productIds } : -1;
            }
        }

        const { count, rows } = await inventoryRepo.findAndCountBalances({
            where,
            limit,
            offset,
        });

        return res.status(200).json({
            success: true,
            message: INVENTORY_MESSAGES.BALANCES_SUCCESS,
            data: rows,
            pagination: {
                total: count,
                current_page: page,
                per_page: limit,
                last_page: Math.max(Math.ceil(count / limit), 1),
                has_next_page: page * limit < count,
                has_previous_page: page > 1,
            },
        });
    } catch (error) {
        return sendError(res, error, INVENTORY_MESSAGES.FAILED_BALANCES);
    }
};

/* ---------- Ledger ---------- */

const getLedger = async (req, res) => {
    try {
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);

        const result = await inventoryService.getStockLedger({
            productId: req.query.productId,
            variantId: req.query.variantId,
            warehouseId: req.query.warehouseId,
            movementType: req.query.movementType,
            from: req.query.from,
            to: req.query.to,
            page,
            limit,
        });

        return res.status(200).json({
            success: true,
            message: INVENTORY_MESSAGES.LEDGER_SUCCESS,
            data: result.rows,
            pagination: {
                total: result.pagination.total,
                current_page: result.pagination.page,
                per_page: result.pagination.limit,
                last_page: result.pagination.totalPages,
                has_next_page: result.pagination.page < result.pagination.totalPages,
                has_previous_page: result.pagination.page > 1,
            },
        });
    } catch (error) {
        return sendError(res, error, INVENTORY_MESSAGES.FAILED_LEDGER);
    }
};

/* ---------- Warehouses ---------- */

const listWarehouses = async (req, res) => {
    try {
        const warehouses = await warehouseRepo.findAll({
            activeOnly: req.query.activeOnly === "true",
        });
        return res.status(200).json({
            success: true,
            message: INVENTORY_MESSAGES.WAREHOUSES_SUCCESS,
            data: warehouses,
        });
    } catch (error) {
        return sendError(res, error, INVENTORY_MESSAGES.FAILED_WAREHOUSES);
    }
};

const createWarehouse = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const body = req.body || {};
        const code = normalizeCode(body.code);
        const name = normalizeName(body.name);

        if (body.isDefault === true) {
            await warehouseRepo.clearDefault({ transaction });
        }

        const warehouse = await warehouseRepo.create(
            {
                code,
                name,
                address: parseOptionalString(body.address) ?? null,
                phone: parseOptionalString(body.phone) ?? null,
                email: parseOptionalString(body.email) ?? null,
                isActive: body.isActive !== false,
                isDefault: body.isDefault === true,
            },
            { transaction },
        );
        await transaction.commit();

        return res.status(201).json({
            success: true,
            message: INVENTORY_MESSAGES.WAREHOUSE_CREATE_SUCCESS,
            data: warehouse,
        });
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        return sendError(res, error, INVENTORY_MESSAGES.FAILED_CREATE_WAREHOUSE);
    }
};

const updateWarehouse = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const warehouse = await warehouseRepo.findById(req.params.id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!warehouse) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: INVENTORY_MESSAGES.WAREHOUSE_NOT_FOUND,
            });
        }

        if (req.body.isDefault === true) {
            await warehouseRepo.clearDefault({ transaction });
        }

        await warehouse.update(
            {
                ...(req.body.code !== undefined ? { code: normalizeCode(req.body.code) } : {}),
                ...(req.body.name !== undefined ? { name: normalizeName(req.body.name) } : {}),
                ...(req.body.address !== undefined ? { address: req.body.address || null } : {}),
                ...(req.body.phone !== undefined ? { phone: req.body.phone || null } : {}),
                ...(req.body.email !== undefined ? { email: req.body.email || null } : {}),
                ...(req.body.isActive !== undefined ? { isActive: req.body.isActive === true } : {}),
                ...(req.body.isDefault !== undefined ? { isDefault: req.body.isDefault === true } : {}),
            },
            { transaction },
        );
        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: INVENTORY_MESSAGES.WAREHOUSE_UPDATE_SUCCESS,
            data: warehouse,
        });
    } catch (error) {
        if (!transaction.finished) await transaction.rollback();
        return sendError(res, error, INVENTORY_MESSAGES.FAILED_UPDATE_WAREHOUSE);
    }
};

/* ---------- Stock actions ---------- */

const receiveStock = async (req, res) => {
    try {
        const result = await inventoryService.receiveStock({
            ...req.body,
            performedById: req.user.id,
        });
        return res.status(result.duplicate ? 200 : 201).json({
            success: true,
            message: result.duplicate
                ? INVENTORY_MESSAGES.RECEIVE_DUPLICATE
                : INVENTORY_MESSAGES.RECEIVE_SUCCESS,
            data: result,
        });
    } catch (error) {
        return sendError(res, error, INVENTORY_MESSAGES.FAILED_RECEIVE);
    }
};

const adjustStock = async (req, res) => {
    try {
        const result = await inventoryService.adjustStock({
            ...req.body,
            performedById: req.user.id,
        });
        return res.status(result.duplicate ? 200 : 201).json({
            success: true,
            message: result.duplicate
                ? INVENTORY_MESSAGES.ADJUST_DUPLICATE
                : INVENTORY_MESSAGES.ADJUST_SUCCESS,
            data: result,
        });
    } catch (error) {
        return sendError(res, error, INVENTORY_MESSAGES.FAILED_ADJUST);
    }
};

module.exports = {
    getOverview,
    getBalances,
    getLedger,
    listWarehouses,
    createWarehouse,
    updateWarehouse,
    receiveStock,
    adjustStock,
};