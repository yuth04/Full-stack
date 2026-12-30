"use strict";

const { Op } = require("sequelize");
const {
    sequelize,
    Product,
    ProductVariant,
    Warehouse,
    WarehouseLocation,
    InventoryBalance,
    InventoryBatch,
    InventoryTransaction,
    InventoryTransactionItem,
    InventoryLedger,
} = require("../../../../../models");

/* ---------- overview ---------- */

const findBalanceTotals = (where = {}) =>
    InventoryBalance.findAll({
        where,
        attributes: ["quantityOnHand", "quantityReserved", "quantityDamaged", "reorderLevel"],
    });

const countLowStock = async (warehouseId) => {
    const rows = await sequelize.query(
        `SELECT COUNT(*)::int AS count
         FROM "InventoryBalances"
         WHERE "quantityOnHand" <= "reorderLevel"
         ${warehouseId ? 'AND "warehouseId" = :warehouseId' : ""}`,
        {
            replacements: warehouseId ? { warehouseId } : {},
            type: sequelize.QueryTypes.SELECT,
        },
    );
    return rows[0]?.count || 0;
};

const findRecentLedger = (where = {}, limit = 10) =>
    InventoryLedger.findAll({
        where,
        order: [
            ["createdAt", "DESC"],
            ["id", "DESC"],
        ],
        limit,
        include: [
            { model: Product, as: "product", attributes: ["id", "productName"] },
            { model: ProductVariant, as: "variant", attributes: ["id", "variantName", "sku"], required: false },
            { model: Warehouse, as: "warehouse", attributes: ["id", "name", "code"] },
        ],
    });

const countPostedTransactions = () =>
    InventoryTransaction.count({ where: { status: "POSTED" } });

/* ---------- balances ---------- */

const searchProductIdsByName = async (search) => {
    const products = await Product.findAll({
        attributes: ["id"],
        where: { productName: { [Op.iLike]: `%${search}%` } },
    });
    return products.map((p) => p.id);
};

const findAndCountBalances = ({ where, limit, offset }) =>
    InventoryBalance.findAndCountAll({
        where,
        include: [
            { model: Product, as: "product", attributes: ["id", "productName", "image"] },
            { model: ProductVariant, as: "variant", attributes: ["id", "variantName", "sku"], required: false },
            { model: Warehouse, as: "warehouse", attributes: ["id", "name", "code"] },
            { model: WarehouseLocation, as: "location", attributes: ["id", "name", "code"], required: false },
        ],
        distinct: true,
        limit,
        offset,
        order: [["updatedAt", "DESC"]],
    });

/* ---------- balance helpers ---------- */

const findOrCreateBalance = async (where, transaction) => {
    const [balance, created] = await InventoryBalance.findOrCreate({
        where,
        defaults: {
            ...where,
            quantityOnHand: 0,
            quantityReserved: 0,
            quantityDamaged: 0,
            reorderLevel: 0,
        },
        transaction,
    });
    if (!created) {
        await balance.reload({ transaction, lock: transaction.LOCK.UPDATE });
    }
    return balance;
};

const findAllBalancesForStock = async ({ productIds, warehouseIds, variantIds, includeActiveWarehouse }) => {
    const where = { productId: { [Op.in]: productIds } };
    if (warehouseIds) where.warehouseId = { [Op.in]: warehouseIds };
    if (variantIds !== undefined) where.variantId = { [Op.in]: variantIds };

    const options = {
        where,
        attributes: ["productId", "variantId", "quantityOnHand", "quantityReserved", "quantityDamaged"],
    };

    if (includeActiveWarehouse) {
        options.include = [
            {
                model: Warehouse,
                as: "warehouse",
                attributes: [],
                where: { isActive: true },
                required: true,
            },
        ];
        options.raw = true;
    }

    return InventoryBalance.findAll(options);
};

/* ---------- transactions ---------- */

const findIdempotentTransaction = (idempotencyKey, transaction) => {
    if (!idempotencyKey) return null;
    return InventoryTransaction.findOne({
        where: { idempotencyKey },
        transaction,
        lock: transaction.LOCK.UPDATE,
    });
};

const createTransaction = (data, transaction) =>
    InventoryTransaction.create(data, { transaction });

const createTransactionItem = (data, transaction) =>
    InventoryTransactionItem.create(data, { transaction });

const postTransaction = (tx, performedById, transaction) =>
    tx.update(
        {
            status: "POSTED",
            postedById: performedById,
            postedAt: new Date(),
        },
        { transaction },
    );

const findTransactionByMatchers = (where, transaction) =>
    InventoryTransaction.findOne({
        where,
        transaction,
        lock: transaction.LOCK.UPDATE,
    });

const findLedgerByTransactionId = (transactionId, transaction) =>
    InventoryLedger.findAll({
        where: { transactionId },
        order: [["id", "ASC"]],
        transaction,
        lock: transaction.LOCK.UPDATE,
    });

/* ---------- ledger ---------- */

const createLedgerEntry = (data, transaction) =>
    InventoryLedger.create(data, { transaction });

const findAndCountLedger = ({ where, limit, offset }) =>
    InventoryLedger.findAndCountAll({
        where,
        order: [
            ["createdAt", "DESC"],
            ["id", "DESC"],
        ],
        limit,
        offset,
        include: [
            { model: Product, as: "product", attributes: ["id", "productName"] },
            { model: ProductVariant, as: "variant", attributes: ["id", "variantName", "sku"], required: false },
            { model: Warehouse, as: "warehouse", attributes: ["id", "name", "code"] },
        ],
    });
/* ---------- batches ---------- */

const findOrCreateBatch = async (where, defaults, transaction) => {
    const [batch, created] = await InventoryBatch.findOrCreate({
        where,
        defaults,
        transaction,
    });
    if (!created) {
        await batch.reload({ transaction, lock: transaction.LOCK.UPDATE });
    }
    return { batch, created };
};

const findActiveBatchesForStock = ({ productId, variantId, warehouseId, locationId, transaction }) => {
    const where = {
        productId,
        variantId: variantId ?? null,
        warehouseId,
        quantityRemaining: { [Op.gt]: 0 },
        status: "ACTIVE",
    };
    if (locationId !== undefined && locationId !== null) where.locationId = locationId;

    return InventoryBatch.findAll({
        where,
        order: [
            ["receivedAt", "ASC"],
            ["id", "ASC"],
        ],
        transaction,
        lock: transaction.LOCK.UPDATE,
    });
};

const findBatchById = (id, transaction) =>
    InventoryBatch.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
    });

/* ---------- products / variants ---------- */

const findProductForUpdate = (id, transaction) =>
    Product.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });

const findVariantForProduct = (id, productId, transaction) =>
    ProductVariant.findOne({ where: { id, productId }, transaction });

const getActiveWarehouseCount = () => Warehouse.count({ where: { isActive: true } });

const findPublicInStockProductIds = async (warehouseIds) => {
    const rows = await sequelize.query(
        `SELECT DISTINCT balance."productId" AS "productId"
         FROM "InventoryBalances" AS balance
         INNER JOIN "Warehouses" AS warehouse
           ON warehouse."id" = balance."warehouseId"
           AND warehouse."isActive" = TRUE
         LEFT JOIN "ProductVariants" AS variant
           ON variant."id" = balance."variantId"
           AND variant."productId" = balance."productId"
         WHERE balance."warehouseId" IN (:warehouseIds)
           AND GREATEST(
             balance."quantityOnHand" - balance."quantityReserved" - balance."quantityDamaged",
             0
           ) > 0
           AND (
             (balance."variantId" IS NOT NULL AND variant."isActive" = TRUE)
             OR (
               balance."variantId" IS NULL
               AND NOT EXISTS (
                 SELECT 1
                 FROM "ProductVariants" AS active_variant
                 WHERE active_variant."productId" = balance."productId"
                   AND active_variant."isActive" = TRUE
               )
             )
           )`,
        {
            replacements: { warehouseIds },
            type: sequelize.QueryTypes.SELECT,
        },
    );
    return rows.map((row) => Number(row.productId));
};

module.exports = {
    sequelize,
    findBalanceTotals,
    countLowStock,
    findRecentLedger,
    countPostedTransactions,
    searchProductIdsByName,
    findAndCountBalances,
    findOrCreateBalance,
    findAllBalancesForStock,
    findIdempotentTransaction,
    createTransaction,
    createTransactionItem,
    postTransaction,
    findTransactionByMatchers,
    findLedgerByTransactionId,
    createLedgerEntry,
    findAndCountLedger,
    findOrCreateBatch,
    findActiveBatchesForStock,
    findBatchById,
    findProductForUpdate,
    findVariantForProduct,
    getActiveWarehouseCount,
    findPublicInStockProductIds,
};