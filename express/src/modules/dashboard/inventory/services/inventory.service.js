"use strict";

const {
    sequelize,
    findOrCreateBalance,
    findAllBalancesForStock,
    findIdempotentTransaction,
    createTransaction: insertTransaction,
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
} = require("../repositories/inventory.repository");
const warehouseRepo = require("../repositories/warehouse.repository");
const productCache = require("../../products/services/productCache");
const { clearProductVariantCache } = require("../../products/services/productVariantCache");
const { Op } = require("sequelize");
const {
    requirePositiveId,
    optionalPositiveId,
    toInteger,
    createError,
} = require("../validators/inventory.validation");

/* ---------- pure helpers ---------- */

const getAvailableQuantity = (balance) =>
    Math.max(
        0,
        Number(balance.quantityOnHand || 0) -
        Number(balance.quantityReserved || 0) -
        Number(balance.quantityDamaged || 0),
    );

const invalidateAvailabilityCacheAfterCommit = (transaction) => {
    transaction.afterCommit(async () => {
        try {
            await Promise.all([
                productCache.clearProductCache(),
                clearProductVariantCache(),
            ]);
        } catch (error) {
            console.error("Inventory availability cache invalidation failed:", error.message);
        }
    });
};

/* ---------- validators within a transaction ---------- */

const validateLocation = async ({ warehouseId, locationId }, transaction) => {
    if (locationId !== null && locationId !== undefined) {
        const location = await warehouseRepo.findLocation(locationId, {
            warehouseId,
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!location) {
            throw createError(400, "Location does not belong to the selected warehouse.");
        }
    }
};

const validateStockTarget = async (
    { productId, variantId, warehouseId, locationId },
    transaction,
) => {
    const product = await findProductForUpdate(productId, transaction);
    if (!product) throw createError(404, "Product not found.");

    const warehouse = await warehouseRepo.findById(warehouseId, { transaction });
    if (!warehouse) throw createError(404, "Warehouse not found.");

    if (variantId !== null && variantId !== undefined) {
        const variant = await findVariantForProduct(variantId, productId, transaction);
        if (!variant) {
            throw createError(400, "Variant does not belong to the selected product.");
        }
    }

    await validateLocation({ warehouseId, locationId }, transaction);
};

const balanceWhere = ({
    productId,
    variantId = null,
    warehouseId,
    locationId = null,
}) => ({
    productId,
    variantId: variantId ?? null,
    warehouseId,
    locationId: locationId ?? null,
});

const buildLedgerEntry = ({
    transactionId,
    transactionItemId = null,
    transactionReference,
    movementType,
    productId,
    variantId = null,
    warehouseId,
    locationId = null,
    batchId = null,
    quantityIn = 0,
    quantityOut = 0,
    balanceAfter,
    unitCost = 0,
    reason = null,
    performedById,
    approvedById = null,
    reversalOfLedgerId = null,
}) => ({
    transactionId,
    transactionItemId,
    transactionReference,
    movementType,
    productId,
    variantId: variantId ?? null,
    warehouseId,
    locationId: locationId ?? null,
    batchId,
    quantityIn,
    quantityOut,
    balanceAfter,
    unitCost,
    reason,
    performedById,
    approvedById,
    reversalOfLedgerId,
});
/* ---------- transaction creation ---------- */

const createTransaction = async (data, transaction) => {
    const existing = await findTransactionByMatchers(
        { referenceNumber: data.referenceNumber },
        transaction,
    );
    if (existing) {
        throw createError(
            409,
            `Reference "${data.referenceNumber}" already exists. Please use a different one.`,
        );
    }
    return insertTransaction(data, transaction);
};
/* ---------- stock operations ---------- */

const receiveStock = async (input) =>
    sequelize.transaction(async (transaction) => {
        const idempotencyKey = input.idempotencyKey || null;
        const existing = await findIdempotentTransaction(idempotencyKey, transaction);
        if (existing) return { duplicate: true, transaction: existing };

        const productId = requirePositiveId(input.productId, "product ID");
        const variantId = optionalPositiveId(input.variantId, "variant ID");
        const warehouseId = requirePositiveId(input.warehouseId, "warehouse ID");
        const locationId = optionalPositiveId(input.locationId, "location ID");
        const quantity = toInteger(input.quantity, "quantity");
        if (quantity === 0) throw createError(400, "quantity must be greater than zero.");
        const unitCost = Number(input.unitCost ?? 0);
        if (!Number.isFinite(unitCost) || unitCost < 0) {
            throw createError(400, "unitCost must be non-negative.");
        }
        const performedById = requirePositiveId(input.performedById, "user ID");
        await validateStockTarget(
            { productId, variantId, warehouseId, locationId },
            transaction,
        );

        const inventoryTransaction = await createTransaction(
            {
                transactionType: "PURCHASE_RECEIVING",
                referenceNumber: input.referenceNumber,
                idempotencyKey,
                sourceType: input.sourceType || null,
                sourceId: input.sourceId || null,
                createdById: performedById,
                notes: input.notes || null,
                status: "DRAFT",
            },
            transaction,
        );

        const item = await createTransactionItem(
            {
                transactionId: inventoryTransaction.id,
                productId,
                variantId,
                warehouseId,
                locationId,
                quantityIn: quantity,
                quantityOut: 0,
                unitCost,
            },
            transaction,
        );

        // batch
        let batch = null;
        if (input.batchNumber) {
            const where = { batchNumber: input.batchNumber };
            const defaults = {
                productId,
                variantId: variantId ?? null,
                warehouseId,
                locationId: locationId ?? null,
                supplierId: input.supplierId ?? null,
                receiptItemId: input.receiptItemId ?? null,
                expiryDate: input.expiryDate ?? null,
                status: "ACTIVE",
                batchNumber: input.batchNumber,
                quantityReceived: quantity,
                quantityRemaining: quantity,
                costPrice: unitCost,
                receivedAt: new Date(),
            };
            const res = await findOrCreateBatch(where, defaults, transaction);
            batch = res.batch;
            if (!res.created) {
                if (
                    batch.productId !== productId ||
                    batch.variantId !== (variantId ?? null) ||
                    batch.warehouseId !== warehouseId
                ) {
                    throw createError(409, "Batch belongs to another stock position.");
                }
                batch.quantityReceived += quantity;
                batch.quantityRemaining += quantity;
                await batch.save({ transaction });
            }
            await item.update({ batchId: batch.id }, { transaction });
        }

        const balance = await findOrCreateBalance(
            balanceWhere({ productId, variantId, warehouseId, locationId }),
            transaction,
        );
        balance.quantityOnHand += quantity;
        await balance.save({ transaction });

        await createLedgerEntry(
            buildLedgerEntry({
                transactionId: inventoryTransaction.id,
                transactionItemId: item.id,
                transactionReference: inventoryTransaction.referenceNumber,
                movementType: "PURCHASE_RECEIVING",
                productId,
                variantId,
                warehouseId,
                locationId,
                batchId: batch?.id || null,
                quantityIn: quantity,
                quantityOut: 0,
                balanceAfter: balance.quantityOnHand,
                unitCost,
                reason: input.notes,
                performedById,
            }),
            transaction,
        );

        await postTransaction(inventoryTransaction, performedById, transaction);
        invalidateAvailabilityCacheAfterCommit(transaction);
        return { duplicate: false, transaction: inventoryTransaction, balance, batch };
    });

const deductStockInTransaction = async (input, transaction) => {
    const idempotencyKey = input.idempotencyKey || null;
    const existing = await findIdempotentTransaction(idempotencyKey, transaction);
    if (existing) return { duplicate: true, transaction: existing };

    const productId = requirePositiveId(input.productId, "product ID");
    const variantId = optionalPositiveId(input.variantId, "variant ID");
    const warehouseId = requirePositiveId(input.warehouseId, "warehouse ID");
    const locationId = optionalPositiveId(input.locationId, "location ID");
    const quantity = toInteger(input.quantity, "quantity");
    if (quantity === 0) throw createError(400, "quantity must be greater than zero.");
    const performedById = requirePositiveId(input.performedById, "user ID");
    await validateStockTarget(
        { productId, variantId, warehouseId, locationId },
        transaction,
    );

    const inventoryTransaction = await createTransaction(
        {
            transactionType: input.transactionType || "SALE_DEDUCTION",
            referenceNumber: input.referenceNumber,
            idempotencyKey,
            sourceType: input.sourceType || null,
            sourceId: input.sourceId || null,
            createdById: performedById,
            notes: input.notes || null,
            status: "DRAFT",
        },
        transaction,
    );

    const item = await createTransactionItem(
        {
            transactionId: inventoryTransaction.id,
            productId,
            variantId,
            warehouseId,
            locationId,
            quantityIn: 0,
            quantityOut: quantity,
            unitCost: Number(input.unitCost ?? 0),
        },
        transaction,
    );

    const balance = await findOrCreateBalance(
        balanceWhere({ productId, variantId, warehouseId, locationId }),
        transaction,
    );
    const available = getAvailableQuantity(balance);
    if (available < quantity) {
        throw createError(
            409,
            `Insufficient available stock. Available: ${available}, requested: ${quantity}.`,
        );
    }

    const batches = await findActiveBatchesForStock({
        productId,
        variantId,
        warehouseId,
        locationId,
        transaction,
    });

    let remaining = quantity;
    const allocations = [];
    for (const batch of batches) {
        if (remaining === 0) break;
        const allocated = Math.min(remaining, batch.quantityRemaining);
        batch.quantityRemaining -= allocated;
        await batch.save({ transaction });
        remaining -= allocated;
        allocations.push({ batch, quantity: allocated });
    }

    if (remaining > 0 && batches.length > 0) {
        throw createError(409, "Batch quantities do not reconcile with the inventory balance.");
    }

    const balanceBeforeDeduction = balance.quantityOnHand;
    balance.quantityOnHand -= quantity;
    await balance.save({ transaction });

    if (allocations.length) {
        let ledgerBalanceAfter = balanceBeforeDeduction;
        for (const allocation of allocations) {
            ledgerBalanceAfter -= allocation.quantity;
            await createLedgerEntry(
                buildLedgerEntry({
                    transactionId: inventoryTransaction.id,
                    transactionItemId: item.id,
                    transactionReference: inventoryTransaction.referenceNumber,
                    movementType: input.movementType || "SALE",
                    productId,
                    variantId,
                    warehouseId,
                    locationId,
                    batchId: allocation.batch.id,
                    quantityIn: 0,
                    quantityOut: allocation.quantity,
                    balanceAfter: ledgerBalanceAfter,
                    unitCost: allocation.batch.costPrice,
                    reason: input.notes,
                    performedById,
                    approvedById: input.approvedById || null,
                }),
                transaction,
            );
        }
    } else {
        await createLedgerEntry(
            buildLedgerEntry({
                transactionId: inventoryTransaction.id,
                transactionItemId: item.id,
                transactionReference: inventoryTransaction.referenceNumber,
                movementType: input.movementType || "SALE",
                productId,
                variantId,
                warehouseId,
                locationId,
                quantityIn: 0,
                quantityOut: quantity,
                balanceAfter: balance.quantityOnHand,
                unitCost: Number(input.unitCost ?? 0),
                reason: input.notes,
                performedById,
                approvedById: input.approvedById || null,
            }),
            transaction,
        );
    }

    await postTransaction(inventoryTransaction, performedById, transaction);
    invalidateAvailabilityCacheAfterCommit(transaction);
    return { duplicate: false, transaction: inventoryTransaction, balance, allocations };
};

const deductStock = async (input) =>
    input.transaction
        ? deductStockInTransaction(input, input.transaction)
        : sequelize.transaction((transaction) => deductStockInTransaction(input, transaction));

const reserveStock = async (input) =>
    sequelize.transaction(async (transaction) => {
        const idempotencyKey = input.idempotencyKey || null;
        const existing = await findIdempotentTransaction(idempotencyKey, transaction);
        if (existing) return { duplicate: true, transaction: existing };

        const productId = requirePositiveId(input.productId, "product ID");
        const variantId = optionalPositiveId(input.variantId, "variant ID");
        const warehouseId = requirePositiveId(input.warehouseId, "warehouse ID");
        const locationId = optionalPositiveId(input.locationId, "location ID");
        const quantity = toInteger(input.quantity, "quantity");
        if (quantity === 0) throw createError(400, "quantity must be greater than zero.");
        const performedById = requirePositiveId(input.performedById, "user ID");
        await validateStockTarget(
            { productId, variantId, warehouseId, locationId },
            transaction,
        );

        const inventoryTransaction = await createTransaction(
            {
                transactionType: "STOCK_RESERVATION",
                referenceNumber: input.referenceNumber,
                idempotencyKey,
                sourceType: input.sourceType || null,
                sourceId: input.sourceId || null,
                createdById: performedById,
                status: "DRAFT",
            },
            transaction,
        );

        const item = await createTransactionItem(
            {
                transactionId: inventoryTransaction.id,
                productId,
                variantId,
                warehouseId,
                locationId,
                quantityIn: 0,
                quantityOut: 0,
            },
            transaction,
        );

        const balance = await findOrCreateBalance(
            balanceWhere({ productId, variantId, warehouseId, locationId }),
            transaction,
        );
        if (getAvailableQuantity(balance) < quantity) {
            throw createError(409, "Insufficient stock to reserve.");
        }
        balance.quantityReserved += quantity;
        await balance.save({ transaction });

        await createLedgerEntry(
            buildLedgerEntry({
                transactionId: inventoryTransaction.id,
                transactionItemId: item.id,
                transactionReference: inventoryTransaction.referenceNumber,
                movementType: "STOCK_RESERVED",
                productId,
                variantId,
                warehouseId,
                locationId,
                quantityIn: 0,
                quantityOut: 0,
                balanceAfter: balance.quantityOnHand,
                reason: input.notes,
                performedById,
            }),
            transaction,
        );

        await postTransaction(inventoryTransaction, performedById, transaction);
        invalidateAvailabilityCacheAfterCommit(transaction);
        return { duplicate: false, transaction: inventoryTransaction, balance };
    });

const releaseStock = async (input) =>
    sequelize.transaction(async (transaction) => {
        const idempotencyKey = input.idempotencyKey || null;
        const existing = await findIdempotentTransaction(idempotencyKey, transaction);
        if (existing) return { duplicate: true, transaction: existing };

        const productId = requirePositiveId(input.productId, "product ID");
        const variantId = optionalPositiveId(input.variantId, "variant ID");
        const warehouseId = requirePositiveId(input.warehouseId, "warehouse ID");
        const locationId = optionalPositiveId(input.locationId, "location ID");
        const quantity = toInteger(input.quantity, "quantity");
        if (quantity === 0) throw createError(400, "quantity must be greater than zero.");
        const performedById = requirePositiveId(input.performedById, "user ID");
        await validateStockTarget(
            { productId, variantId, warehouseId, locationId },
            transaction,
        );

        const balance = await findOrCreateBalance(
            balanceWhere({ productId, variantId, warehouseId, locationId }),
            transaction,
        );
        if (balance.quantityReserved < quantity) {
            throw createError(409, "Reserved quantity is insufficient.");
        }
        balance.quantityReserved -= quantity;
        await balance.save({ transaction });

        const inventoryTransaction = await createTransaction(
            {
                transactionType: "STOCK_RESERVATION_RELEASE",
                referenceNumber: input.referenceNumber,
                idempotencyKey,
                sourceType: input.sourceType || null,
                sourceId: input.sourceId || null,
                createdById: performedById,
                status: "DRAFT",
            },
            transaction,
        );
        const item = await createTransactionItem(
            {
                transactionId: inventoryTransaction.id,
                productId,
                variantId,
                warehouseId,
                locationId,
                quantityIn: 0,
                quantityOut: 0,
            },
            transaction,
        );

        await createLedgerEntry(
            buildLedgerEntry({
                transactionId: inventoryTransaction.id,
                transactionItemId: item.id,
                transactionReference: inventoryTransaction.referenceNumber,
                movementType: "STOCK_RELEASED",
                productId,
                variantId,
                warehouseId,
                locationId,
                quantityIn: 0,
                quantityOut: 0,
                balanceAfter: balance.quantityOnHand,
                reason: input.notes,
                performedById,
            }),
            transaction,
        );

        await postTransaction(inventoryTransaction, performedById, transaction);
        invalidateAvailabilityCacheAfterCommit(transaction);
        return { duplicate: false, transaction: inventoryTransaction, balance };
    });

const adjustStock = async (input) =>
    sequelize.transaction(async (transaction) => {
        const idempotencyKey = input.idempotencyKey || null;
        const existing = await findIdempotentTransaction(idempotencyKey, transaction);
        if (existing) return { duplicate: true, transaction: existing };

        const productId = requirePositiveId(input.productId, "product ID");
        const variantId = optionalPositiveId(input.variantId, "variant ID");
        const warehouseId = requirePositiveId(input.warehouseId, "warehouse ID");
        const locationId = optionalPositiveId(input.locationId, "location ID");
        const difference = Number(input.difference);
        if (!Number.isSafeInteger(difference) || difference === 0) {
            throw createError(400, "difference must be a non-zero integer.");
        }
        const performedById = requirePositiveId(input.performedById, "user ID");
        await validateStockTarget(
            { productId, variantId, warehouseId, locationId },
            transaction,
        );

        const inventoryTransaction = await createTransaction(
            {
                transactionType: "STOCK_ADJUSTMENT",
                referenceNumber: input.referenceNumber,
                idempotencyKey,
                sourceType: input.sourceType || null,
                sourceId: input.sourceId || null,
                createdById: performedById,
                notes: input.notes || null,
                status: "DRAFT",
            },
            transaction,
        );

        const item = await createTransactionItem(
            {
                transactionId: inventoryTransaction.id,
                productId,
                variantId,
                warehouseId,
                locationId,
                batchId: input.batchId || null,
                quantityIn: difference > 0 ? difference : 0,
                quantityOut: difference < 0 ? Math.abs(difference) : 0,
                unitCost: Number(input.unitCost ?? 0),
            },
            transaction,
        );

        const balance = await findOrCreateBalance(
            balanceWhere({ productId, variantId, warehouseId, locationId }),
            transaction,
        );
        if (
            difference < 0 &&
            getAvailableQuantity(balance) < Math.abs(difference)
        ) {
            throw createError(409, "Insufficient available stock for adjustment.");
        }

        balance.quantityOnHand += difference;
        await balance.save({ transaction });

        if (input.batchId) {
            const batch = await findBatchById(input.batchId, transaction);
            if (
                !batch ||
                batch.productId !== productId ||
                batch.variantId !== (variantId ?? null) ||
                batch.warehouseId !== warehouseId
            ) {
                throw createError(400, "Batch does not belong to the adjustment stock position.");
            }
            if (difference > 0) batch.quantityReceived += difference;
            batch.quantityRemaining += difference;
            if (batch.quantityRemaining < 0 || batch.quantityRemaining > batch.quantityReceived) {
                throw createError(409, "Adjustment would make the batch quantity invalid.");
            }
            await batch.save({ transaction });
        }

        await createLedgerEntry(
            buildLedgerEntry({
                transactionId: inventoryTransaction.id,
                transactionItemId: item.id,
                transactionReference: inventoryTransaction.referenceNumber,
                movementType: difference > 0 ? "ADJUSTMENT_INCREASE" : "ADJUSTMENT_DECREASE",
                productId,
                variantId,
                warehouseId,
                locationId,
                batchId: input.batchId || null,
                quantityIn: difference > 0 ? difference : 0,
                quantityOut: difference < 0 ? Math.abs(difference) : 0,
                balanceAfter: balance.quantityOnHand,
                unitCost: Number(input.unitCost ?? 0),
                reason: input.notes || input.reason,
                performedById,
                approvedById: input.approvedById || null,
            }),
            transaction,
        );

        await postTransaction(inventoryTransaction, performedById, transaction);
        invalidateAvailabilityCacheAfterCommit(transaction);
        return { duplicate: false, transaction: inventoryTransaction, balance };
    });

const transferStock = async (input) =>
    sequelize.transaction(async (transaction) => {
        const idempotencyKey = input.idempotencyKey || null;
        const existing = await findIdempotentTransaction(idempotencyKey, transaction);
        if (existing) return { duplicate: true, transaction: existing };

        const productId = requirePositiveId(input.productId, "product ID");
        const variantId = optionalPositiveId(input.variantId, "variant ID");
        const sourceWarehouseId = requirePositiveId(input.sourceWarehouseId, "source warehouse ID");
        const destinationWarehouseId = requirePositiveId(input.destinationWarehouseId, "destination warehouse ID");
        const sourceLocationId = optionalPositiveId(input.sourceLocationId, "source location ID");
        const destinationLocationId = optionalPositiveId(input.destinationLocationId, "destination location ID");
        const quantity = toInteger(input.quantity, "quantity");
        if (quantity === 0) throw createError(400, "quantity must be greater than zero.");
        if (sourceWarehouseId === destinationWarehouseId) {
            throw createError(400, "Source and destination warehouses must differ.");
        }
        const performedById = requirePositiveId(input.performedById, "user ID");

        await validateStockTarget(
            { productId, variantId, warehouseId: sourceWarehouseId, locationId: sourceLocationId },
            transaction,
        );
        await validateStockTarget(
            { productId, variantId, warehouseId: destinationWarehouseId, locationId: destinationLocationId },
            transaction,
        );

        const inventoryTransaction = await createTransaction(
            {
                transactionType: "STOCK_TRANSFER",
                referenceNumber: input.referenceNumber,
                idempotencyKey,
                sourceType: input.sourceType || null,
                sourceId: input.sourceId || null,
                createdById: performedById,
                notes: input.notes || null,
                status: "DRAFT",
            },
            transaction,
        );

        const sourceItem = await createTransactionItem(
            {
                transactionId: inventoryTransaction.id,
                productId,
                variantId,
                warehouseId: sourceWarehouseId,
                locationId: sourceLocationId,
                quantityIn: 0,
                quantityOut: quantity,
            },
            transaction,
        );
        const destinationItem = await createTransactionItem(
            {
                transactionId: inventoryTransaction.id,
                productId,
                variantId,
                warehouseId: destinationWarehouseId,
                locationId: destinationLocationId,
                quantityIn: quantity,
                quantityOut: 0,
            },
            transaction,
        );

        const sourceBalance = await findOrCreateBalance(
            balanceWhere({
                productId,
                variantId,
                warehouseId: sourceWarehouseId,
                locationId: sourceLocationId,
            }),
            transaction,
        );
        const available = getAvailableQuantity(sourceBalance);
        if (available < quantity) {
            throw createError(409, "Insufficient available stock at source warehouse.");
        }

        let remaining = quantity;
        const sourceBatches = await findActiveBatchesForStock({
            productId,
            variantId,
            warehouseId: sourceWarehouseId,
            locationId: sourceLocationId === null ? undefined : sourceLocationId,
            transaction,
        });

        for (const batch of sourceBatches) {
            if (remaining === 0) break;
            const allocated = Math.min(remaining, batch.quantityRemaining);
            batch.quantityRemaining -= allocated;
            await batch.save({ transaction });
            remaining -= allocated;
        }
        if (remaining > 0 && sourceBatches.length > 0) {
            throw createError(409, "Source batch quantities do not reconcile with available stock.");
        }

        sourceBalance.quantityOnHand -= quantity;
        await sourceBalance.save({ transaction });

        const destinationBalance = await findOrCreateBalance(
            balanceWhere({
                productId,
                variantId,
                warehouseId: destinationWarehouseId,
                locationId: destinationLocationId,
            }),
            transaction,
        );
        destinationBalance.quantityOnHand += quantity;
        await destinationBalance.save({ transaction });

        await createLedgerEntry(
            buildLedgerEntry({
                transactionId: inventoryTransaction.id,
                transactionItemId: sourceItem.id,
                transactionReference: inventoryTransaction.referenceNumber,
                movementType: "TRANSFER_OUT",
                productId,
                variantId,
                warehouseId: sourceWarehouseId,
                locationId: sourceLocationId,
                quantityIn: 0,
                quantityOut: quantity,
                balanceAfter: sourceBalance.quantityOnHand,
                reason: input.notes,
                performedById,
            }),
            transaction,
        );
        await createLedgerEntry(
            buildLedgerEntry({
                transactionId: inventoryTransaction.id,
                transactionItemId: destinationItem.id,
                transactionReference: inventoryTransaction.referenceNumber,
                movementType: "TRANSFER_IN",
                productId,
                variantId,
                warehouseId: destinationWarehouseId,
                locationId: destinationLocationId,
                quantityIn: quantity,
                quantityOut: 0,
                balanceAfter: destinationBalance.quantityOnHand,
                reason: input.notes,
                performedById,
            }),
            transaction,
        );

        await postTransaction(inventoryTransaction, performedById, transaction);
        invalidateAvailabilityCacheAfterCommit(transaction);
        return { duplicate: false, transaction: inventoryTransaction, sourceBalance, destinationBalance };
    });

const reverseTransactionInTransaction = async (input, transaction) => {
    const matchers = [];
    if (input.transactionId) matchers.push({ id: Number(input.transactionId) });
    if (input.referenceNumber) matchers.push({ referenceNumber: input.referenceNumber });
    if (input.idempotencyKey) matchers.push({ idempotencyKey: input.idempotencyKey });

    if (matchers.length === 0) {
        throw createError(
            400,
            "An inventory transaction ID, reference number, or idempotency key is required.",
        );
    }

    const original = await findTransactionByMatchers(
        matchers.length === 1 ? matchers[0] : { [Op.or]: matchers },
        transaction,
    );
    if (!original) throw createError(404, "Inventory transaction not found.");
    if (original.status === "REVERSED") {
        throw createError(409, "Inventory transaction is already reversed.");
    }
    if (original.status !== "POSTED") {
        throw createError(409, "Only posted inventory transactions can be reversed.");
    }

    const reversalKey = input.idempotencyKey
        ? `reversal:${input.idempotencyKey}`
        : `reversal:${original.referenceNumber}:${Date.now()}`;
    const existing = await findIdempotentTransaction(reversalKey, transaction);
    if (existing) return { duplicate: true, transaction: existing };

    const performedById = requirePositiveId(input.performedById, "user ID");
    const reversal = await createTransaction(
        {
            transactionType: "REVERSAL",
            referenceNumber: input.referenceNumber
                ? `REV-${input.referenceNumber}`
                : `REV-${original.referenceNumber}`,
            idempotencyKey: reversalKey,
            sourceType: "InventoryTransaction",
            sourceId: original.id,
            createdById: performedById,
            notes: input.notes || null,
            status: "DRAFT",
        },
        transaction,
    );

    const ledgerEntries = await findLedgerByTransactionId(original.id, transaction);

    for (const ledger of ledgerEntries) {
        const balance = await findOrCreateBalance(
            balanceWhere({
                productId: ledger.productId,
                variantId: ledger.variantId,
                warehouseId: ledger.warehouseId,
                locationId: ledger.locationId,
            }),
            transaction,
        );

        if (ledger.quantityIn > 0) {
            if (balance.quantityOnHand < ledger.quantityIn) {
                throw createError(409, "Reversal would make inventory negative.");
            }
            balance.quantityOnHand -= ledger.quantityIn;
        } else if (ledger.quantityOut > 0) {
            balance.quantityOnHand += ledger.quantityOut;
        } else {
            continue;
        }
        await balance.save({ transaction });

        if (ledger.batchId) {
            const batch = await findBatchById(ledger.batchId, transaction);
            if (batch) {
                if (ledger.quantityIn > 0) {
                    batch.quantityRemaining -= ledger.quantityIn;
                    if (batch.quantityRemaining < 0) {
                        throw createError(409, "Reversal would make the batch negative.");
                    }
                } else if (ledger.quantityOut > 0) {
                    batch.quantityRemaining += ledger.quantityOut;
                    if (batch.quantityRemaining > batch.quantityReceived) {
                        throw createError(409, "Reversal would exceed the batch received quantity.");
                    }
                }
                await batch.save({ transaction });
            }
        }

        await createLedgerEntry(
            buildLedgerEntry({
                transactionId: reversal.id,
                transactionItemId: ledger.transactionItemId,
                transactionReference: reversal.referenceNumber,
                movementType: "REVERSAL",
                productId: ledger.productId,
                variantId: ledger.variantId,
                warehouseId: ledger.warehouseId,
                locationId: ledger.locationId,
                batchId: ledger.batchId,
                quantityIn: ledger.quantityOut,
                quantityOut: ledger.quantityIn,
                balanceAfter: balance.quantityOnHand,
                unitCost: ledger.unitCost,
                reason: input.notes || `Reversal of ${original.referenceNumber}`,
                performedById,
                reversalOfLedgerId: ledger.id,
            }),
            transaction,
        );
    }

    await original.update({ status: "REVERSED" }, { transaction });
    await postTransaction(reversal, performedById, transaction);
    invalidateAvailabilityCacheAfterCommit(transaction);
    return { duplicate: false, transaction: reversal };
};

const reverseTransaction = async (input) =>
    input.transaction
        ? reverseTransactionInTransaction(input, input.transaction)
        : sequelize.transaction((transaction) => reverseTransactionInTransaction(input, transaction));

/* ---------- read / query ---------- */

const getStockBalance = async ({ productId, variantId, warehouseId, locationId }) => {
    const where = {};
    if (productId != null) where.productId = requirePositiveId(productId, "product ID");
    if (variantId != null) where.variantId = requirePositiveId(variantId, "variant ID");
    if (warehouseId != null) where.warehouseId = requirePositiveId(warehouseId, "warehouse ID");
    if (locationId != null) where.locationId = requirePositiveId(locationId, "location ID");

    const { InventoryBalance, Product, ProductVariant, Warehouse, WarehouseLocation } = require("../../../../models");
    return InventoryBalance.findAll({
        where,
        include: [
            { model: Product, as: "product" },
            { model: ProductVariant, as: "variant", required: false },
            { model: Warehouse, as: "warehouse" },
            { model: WarehouseLocation, as: "location", required: false },
        ],
    });
};

const getPublicAvailability = async ({ productId, variantIds = null, warehouseIds }) => {
    const safeProductId = requirePositiveId(productId, "product ID");
    if (!Array.isArray(warehouseIds) || warehouseIds.length === 0) {
        throw createError(503, "Storefront warehouse scope is not configured.");
    }

    const safeWarehouseIds = [...new Set(warehouseIds.map((id) => requirePositiveId(id, "warehouse ID")))];

    if (variantIds !== null) {
        if (!Array.isArray(variantIds)) {
            throw createError(400, "Variant IDs must be an array.");
        }
        if (variantIds.length === 0) return new Map();
    }

    const balances = await findAllBalancesForStock({
        productIds: [safeProductId],
        warehouseIds: safeWarehouseIds,
        variantIds: variantIds === null
            ? [null]
            : [...new Set(variantIds.map((id) => requirePositiveId(id, "variant ID")))],
        includeActiveWarehouse: true,
    });

    return balances.reduce((availability, balance) => {
        const variantId = balance.variantId === null ? null : Number(balance.variantId);
        availability.set(
            variantId,
            (availability.get(variantId) || 0) + getAvailableQuantity(balance),
        );
        return availability;
    }, new Map());
};

const getAvailableStockByProductIds = async (productIds) => {
    const safeProductIds = [...new Set(productIds.map((id) => requirePositiveId(id, "product ID")))];
    if (!safeProductIds.length) return new Map();

    const balances = await findAllBalancesForStock({ productIds: safeProductIds });

    return balances.reduce((stockByProduct, balance) => {
        const productId = Number(balance.productId);
        stockByProduct.set(
            productId,
            (stockByProduct.get(productId) || 0) + getAvailableQuantity(balance),
        );
        return stockByProduct;
    }, new Map());
};

const getPublicInStockProductIds = async ({ warehouseIds }) => {
    if (!Array.isArray(warehouseIds) || warehouseIds.length === 0) {
        throw createError(503, "Storefront warehouse scope is not configured.");
    }
    const safeWarehouseIds = [...new Set(warehouseIds.map((id) => requirePositiveId(id, "warehouse ID")))];
    return findPublicInStockProductIds(safeWarehouseIds);
};

const getStockLedger = async ({
    productId,
    variantId,
    warehouseId,
    movementType,
    from,
    to,
    page = 1,
    limit = 50,
}) => {
    const where = {};
    if (productId != null) where.productId = requirePositiveId(productId, "product ID");
    if (variantId != null) where.variantId = requirePositiveId(variantId, "variant ID");
    if (warehouseId != null) where.warehouseId = requirePositiveId(warehouseId, "warehouse ID");
    if (movementType) where.movementType = movementType;
    if (from || to) {
        where.createdAt = {};
        if (from) where.createdAt[Op.gte] = new Date(from);
        if (to) where.createdAt[Op.lte] = new Date(to);
    }

    const safePage = Number.isSafeInteger(Number(page)) && Number(page) > 0 ? Number(page) : 1;
    const safeLimit = Number.isSafeInteger(Number(limit)) && Number(limit) > 0
        ? Math.min(Number(limit), 200)
        : 50;

    const { count, rows } = await findAndCountLedger({
        where,
        limit: safeLimit,
        offset: (safePage - 1) * safeLimit,
    });

    return {
        rows,
        pagination: {
            page: safePage,
            limit: safeLimit,
            total: count,
            totalPages: Math.ceil(count / safeLimit),
        },
    };
};

module.exports = {
    receiveStock,
    deductStock,
    reserveStock,
    releaseStock,
    adjustStock,
    transferStock,
    reverseTransaction,
    getStockBalance,
    getPublicAvailability,
    getAvailableStockByProductIds,
    getPublicInStockProductIds,
    getStockLedger,
    getAvailableQuantity,
};