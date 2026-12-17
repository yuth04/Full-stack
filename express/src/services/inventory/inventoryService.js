'use strict';

const { Op } = require('sequelize');
const db = require('../../../models');
const productCache = require('../product/productCache');
const { clearProductVariantCache } = require('../product/productVariantCache');

const {
  sequelize,
  Warehouse,
  WarehouseLocation,
  Product,
  ProductVariant,
  InventoryBalance,
  InventoryBatch,
  InventoryTransaction,
  InventoryTransactionItem,
  InventoryLedger,
} = db;

const toInteger = (value, name) => {
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 0) {
    throw Object.assign(new Error(`${name} must be a non-negative integer.`), {
      statusCode: 400,
    });
  }
  return number;
};

const requirePositiveId = (value, name) => {
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number <= 0) {
    throw Object.assign(new Error(`Invalid ${name}.`), { statusCode: 400 });
  }
  return number;
};

const getAvailableQuantity = (balance) => Math.max(
  0,
  Number(balance.quantityOnHand || 0) -
    Number(balance.quantityReserved || 0) -
    Number(balance.quantityDamaged || 0),
);

const validateLocation = async ({ warehouseId, locationId }, transaction) => {
  if (locationId !== null && locationId !== undefined) {
    const location = await WarehouseLocation.findOne({
      where: { id: locationId, warehouseId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!location) {
      throw Object.assign(
        new Error('Location does not belong to the selected warehouse.'),
        { statusCode: 400 },
      );
    }
  }
};

const validateStockTarget = async ({
  productId,
  variantId,
  warehouseId,
  locationId,
}, transaction) => {
  const product = await Product.findByPk(productId, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
  if (!product) {
    throw Object.assign(new Error('Product not found.'), { statusCode: 404 });
  }

  const warehouse = await Warehouse.findByPk(warehouseId, { transaction });
  if (!warehouse) {
    throw Object.assign(new Error('Warehouse not found.'), { statusCode: 404 });
  }

  if (variantId !== null && variantId !== undefined) {
    const variant = await ProductVariant.findOne({
      where: { id: variantId, productId },
      transaction,
    });
    if (!variant) {
      throw Object.assign(
        new Error('Variant does not belong to the selected product.'),
        { statusCode: 400 },
      );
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

const findOrCreateBalance = async (target, transaction) => {
  const where = balanceWhere(target);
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

const invalidateAvailabilityCacheAfterCommit = (transaction) => {
  transaction.afterCommit(async () => {
    try {
      await Promise.all([
        productCache.clearProductCache(),
        clearProductVariantCache(),
      ]);
    } catch (error) {
      console.error('Inventory availability cache invalidation failed:', error.message);
    }
  });
};

const findIdempotentTransaction = async (idempotencyKey, transaction) => {
  if (!idempotencyKey) return null;
  return InventoryTransaction.findOne({
    where: { idempotencyKey },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
};

const createTransaction = async ({
  transactionType,
  referenceNumber,
  idempotencyKey,
  sourceType,
  sourceId,
  createdById,
  notes,
}, transaction) => InventoryTransaction.create({
  transactionType,
  referenceNumber,
  idempotencyKey: idempotencyKey || null,
  sourceType: sourceType || null,
  sourceId: sourceId || null,
  createdById,
  notes: notes || null,
  status: 'DRAFT',
}, { transaction });

const createLedgerEntry = async ({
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
}, transaction) => InventoryLedger.create({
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
}, { transaction });

const findOrCreateReceivingBatch = async ({
  productId,
  variantId,
  warehouseId,
  locationId,
  batchNumber,
  quantity,
  unitCost,
  supplierId,
  receiptItemId,
  expiryDate,
}, transaction) => {
  if (!batchNumber) return null;

  const [batch, created] = await InventoryBatch.findOrCreate({
    where: { batchNumber },
    defaults: {
      productId,
      variantId: variantId ?? null,
      warehouseId,
      locationId: locationId ?? null,
      supplierId: supplierId ?? null,
      receiptItemId: receiptItemId ?? null,
      expiryDate: expiryDate ?? null,
      status: 'ACTIVE',
      batchNumber,
      quantityReceived: quantity,
      quantityRemaining: quantity,
      costPrice: unitCost,
      receivedAt: new Date(),
    },
    transaction,
  });

  if (!created) {
    await batch.reload({ transaction, lock: transaction.LOCK.UPDATE });
    if (
      batch.productId !== productId ||
      batch.variantId !== (variantId ?? null) ||
      batch.warehouseId !== warehouseId
    ) {
      throw Object.assign(new Error('Batch belongs to another stock position.'), {
        statusCode: 409,
      });
    }
    batch.quantityReceived += quantity;
    batch.quantityRemaining += quantity;
    await batch.save({ transaction });
  }
  return batch;
};

const receiveStock = async (input) => sequelize.transaction(async (transaction) => {
  const idempotencyKey = input.idempotencyKey || null;
  const existing = await findIdempotentTransaction(idempotencyKey, transaction);
  if (existing) return { duplicate: true, transaction: existing };

  const productId = requirePositiveId(input.productId, 'product ID');
  const variantId = input.variantId == null ? null : requirePositiveId(input.variantId, 'variant ID');
  const warehouseId = requirePositiveId(input.warehouseId, 'warehouse ID');
  const locationId = input.locationId == null ? null : requirePositiveId(input.locationId, 'location ID');
  const quantity = toInteger(input.quantity, 'quantity');
  if (quantity === 0) throw Object.assign(new Error('quantity must be greater than zero.'), { statusCode: 400 });
  const unitCost = Number(input.unitCost ?? 0);
  if (!Number.isFinite(unitCost) || unitCost < 0) {
    throw Object.assign(new Error('unitCost must be non-negative.'), { statusCode: 400 });
  }
  const performedById = requirePositiveId(input.performedById, 'user ID');
  await validateStockTarget({ productId, variantId, warehouseId, locationId }, transaction);

  const inventoryTransaction = await createTransaction({
    transactionType: 'PURCHASE_RECEIVING',
    referenceNumber: input.referenceNumber,
    idempotencyKey,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    createdById: performedById,
    notes: input.notes,
  }, transaction);

  const item = await InventoryTransactionItem.create({
    transactionId: inventoryTransaction.id,
    productId,
    variantId,
    warehouseId,
    locationId,
    quantityIn: quantity,
    quantityOut: 0,
    unitCost,
  }, { transaction });

  const batch = await findOrCreateReceivingBatch({
    productId,
    variantId,
    warehouseId,
    locationId,
    batchNumber: input.batchNumber || null,
    quantity,
    unitCost,
    supplierId: input.supplierId,
    receiptItemId: input.receiptItemId,
    expiryDate: input.expiryDate,
  }, transaction);
  if (batch) await item.update({ batchId: batch.id }, { transaction });

  const balance = await findOrCreateBalance({
    productId,
    variantId,
    warehouseId,
    locationId,
  }, transaction);
  balance.quantityOnHand += quantity;
  await balance.save({ transaction });

  await createLedgerEntry({
    transactionId: inventoryTransaction.id,
    transactionItemId: item.id,
    transactionReference: inventoryTransaction.referenceNumber,
    movementType: 'PURCHASE_RECEIVING',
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
  }, transaction);

  await inventoryTransaction.update({
    status: 'POSTED',
    postedById: performedById,
    postedAt: new Date(),
  }, { transaction });
  invalidateAvailabilityCacheAfterCommit(transaction);
  return { duplicate: false, transaction: inventoryTransaction, balance, batch };
});

const deductStockInTransaction = async (input, transaction) => {
  const idempotencyKey = input.idempotencyKey || null;
  const existing = await findIdempotentTransaction(idempotencyKey, transaction);
  if (existing) return { duplicate: true, transaction: existing };

  const productId = requirePositiveId(input.productId, 'product ID');
  const variantId = input.variantId == null ? null : requirePositiveId(input.variantId, 'variant ID');
  const warehouseId = requirePositiveId(input.warehouseId, 'warehouse ID');
  const locationId = input.locationId == null ? null : requirePositiveId(input.locationId, 'location ID');
  const quantity = toInteger(input.quantity, 'quantity');
  if (quantity === 0) throw Object.assign(new Error('quantity must be greater than zero.'), { statusCode: 400 });
  const performedById = requirePositiveId(input.performedById, 'user ID');
  await validateStockTarget({ productId, variantId, warehouseId, locationId }, transaction);

  const inventoryTransaction = await createTransaction({
    transactionType: input.transactionType || 'SALE_DEDUCTION',
    referenceNumber: input.referenceNumber,
    idempotencyKey,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    createdById: performedById,
    notes: input.notes,
  }, transaction);

  const item = await InventoryTransactionItem.create({
    transactionId: inventoryTransaction.id,
    productId,
    variantId,
    warehouseId,
    locationId,
    quantityIn: 0,
    quantityOut: quantity,
    unitCost: Number(input.unitCost ?? 0),
  }, { transaction });

  const balance = await findOrCreateBalance({
    productId,
    variantId,
    warehouseId,
    locationId,
  }, transaction);
  const available = getAvailableQuantity(balance);
  if (available < quantity) {
    throw Object.assign(
      new Error(`Insufficient available stock. Available: ${available}, requested: ${quantity}.`),
      { statusCode: 409 },
    );
  }

  const batches = await InventoryBatch.findAll({
    where: {
      productId,
      variantId: variantId ?? null,
      warehouseId,
      locationId: locationId ?? null,
      quantityRemaining: { [Op.gt]: 0 },
      status: 'ACTIVE',
    },
    order: [['receivedAt', 'ASC'], ['id', 'ASC']],
    transaction,
    lock: transaction.LOCK.UPDATE,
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

  if (remaining > 0) {
    if (batches.length > 0) {
      throw Object.assign(
        new Error('Batch quantities do not reconcile with the inventory balance.'),
        { statusCode: 409 },
      );
    }
  }

  const balanceBeforeDeduction = balance.quantityOnHand;
  balance.quantityOnHand -= quantity;
  await balance.save({ transaction });

  if (allocations.length) {
    let ledgerBalanceAfter = balanceBeforeDeduction;
    for (const allocation of allocations) {
      ledgerBalanceAfter -= allocation.quantity;
      await createLedgerEntry({
        transactionId: inventoryTransaction.id,
        transactionItemId: item.id,
        transactionReference: inventoryTransaction.referenceNumber,
        movementType: input.movementType || 'SALE',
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
      }, transaction);
    }
  } else {
    await createLedgerEntry({
      transactionId: inventoryTransaction.id,
      transactionItemId: item.id,
      transactionReference: inventoryTransaction.referenceNumber,
      movementType: input.movementType || 'SALE',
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
    }, transaction);
  }

  await inventoryTransaction.update({
    status: 'POSTED',
    postedById: performedById,
    postedAt: new Date(),
  }, { transaction });
  invalidateAvailabilityCacheAfterCommit(transaction);

  return { duplicate: false, transaction: inventoryTransaction, balance, allocations };
};

const deductStock = async (input) => input.transaction
  ? deductStockInTransaction(input, input.transaction)
  : sequelize.transaction((transaction) =>
    deductStockInTransaction(input, transaction));

const reserveStock = async (input) => sequelize.transaction(async (transaction) => {
  const idempotencyKey = input.idempotencyKey || null;
  const existing = await findIdempotentTransaction(idempotencyKey, transaction);
  if (existing) return { duplicate: true, transaction: existing };

  const productId = requirePositiveId(input.productId, 'product ID');
  const variantId = input.variantId == null ? null : requirePositiveId(input.variantId, 'variant ID');
  const warehouseId = requirePositiveId(input.warehouseId, 'warehouse ID');
  const locationId = input.locationId == null ? null : requirePositiveId(input.locationId, 'location ID');
  const quantity = toInteger(input.quantity, 'quantity');
  if (quantity === 0) throw Object.assign(new Error('quantity must be greater than zero.'), { statusCode: 400 });
  const performedById = requirePositiveId(input.performedById, 'user ID');
  await validateStockTarget({ productId, variantId, warehouseId, locationId }, transaction);

  const inventoryTransaction = await createTransaction({
    transactionType: 'STOCK_RESERVATION',
    referenceNumber: input.referenceNumber,
    idempotencyKey,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    createdById: performedById,
  }, transaction);
  const item = await InventoryTransactionItem.create({
    transactionId: inventoryTransaction.id,
    productId,
    variantId,
    warehouseId,
    locationId,
    quantityIn: 0,
    quantityOut: 0,
  }, { transaction });

  const balance = await findOrCreateBalance({
    productId,
    variantId,
    warehouseId,
    locationId,
  }, transaction);
  if (getAvailableQuantity(balance) < quantity) {
    throw Object.assign(new Error('Insufficient stock to reserve.'), { statusCode: 409 });
  }
  balance.quantityReserved += quantity;
  await balance.save({ transaction });

  await createLedgerEntry({
    transactionId: inventoryTransaction.id,
    transactionItemId: item.id,
    transactionReference: inventoryTransaction.referenceNumber,
    movementType: 'STOCK_RESERVED',
    productId,
    variantId,
    warehouseId,
    locationId,
    quantityIn: 0,
    quantityOut: 0,
    balanceAfter: balance.quantityOnHand,
    reason: input.notes,
    performedById,
  }, transaction);

  await inventoryTransaction.update({
    status: 'POSTED',
    postedById: performedById,
    postedAt: new Date(),
  }, { transaction });
  invalidateAvailabilityCacheAfterCommit(transaction);
  return { duplicate: false, transaction: inventoryTransaction, balance };
});

const releaseStock = async (input) => sequelize.transaction(async (transaction) => {
  const idempotencyKey = input.idempotencyKey || null;
  const existing = await findIdempotentTransaction(idempotencyKey, transaction);
  if (existing) return { duplicate: true, transaction: existing };

  const productId = requirePositiveId(input.productId, 'product ID');
  const variantId = input.variantId == null ? null : requirePositiveId(input.variantId, 'variant ID');
  const warehouseId = requirePositiveId(input.warehouseId, 'warehouse ID');
  const locationId = input.locationId == null ? null : requirePositiveId(input.locationId, 'location ID');
  const quantity = toInteger(input.quantity, 'quantity');
  if (quantity === 0) throw Object.assign(new Error('quantity must be greater than zero.'), { statusCode: 400 });
  const performedById = requirePositiveId(input.performedById, 'user ID');
  await validateStockTarget({ productId, variantId, warehouseId, locationId }, transaction);

  const balance = await findOrCreateBalance({
    productId,
    variantId,
    warehouseId,
    locationId,
  }, transaction);
  if (balance.quantityReserved < quantity) {
    throw Object.assign(new Error('Reserved quantity is insufficient.'), { statusCode: 409 });
  }
  balance.quantityReserved -= quantity;
  await balance.save({ transaction });

  const inventoryTransaction = await createTransaction({
    transactionType: 'STOCK_RESERVATION_RELEASE',
    referenceNumber: input.referenceNumber,
    idempotencyKey,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    createdById: performedById,
  }, transaction);
  const item = await InventoryTransactionItem.create({
    transactionId: inventoryTransaction.id,
    productId,
    variantId,
    warehouseId,
    locationId,
    quantityIn: 0,
    quantityOut: 0,
  }, { transaction });

  await createLedgerEntry({
    transactionId: inventoryTransaction.id,
    transactionItemId: item.id,
    transactionReference: inventoryTransaction.referenceNumber,
    movementType: 'STOCK_RELEASED',
    productId,
    variantId,
    warehouseId,
    locationId,
    quantityIn: 0,
    quantityOut: 0,
    balanceAfter: balance.quantityOnHand,
    reason: input.notes,
    performedById,
  }, transaction);

  await inventoryTransaction.update({
    status: 'POSTED',
    postedById: performedById,
    postedAt: new Date(),
  }, { transaction });
  invalidateAvailabilityCacheAfterCommit(transaction);
  return { duplicate: false, transaction: inventoryTransaction, balance };
});

const adjustStock = async (input) => sequelize.transaction(async (transaction) => {
  const idempotencyKey = input.idempotencyKey || null;
  const existing = await findIdempotentTransaction(idempotencyKey, transaction);
  if (existing) return { duplicate: true, transaction: existing };

  const productId = requirePositiveId(input.productId, 'product ID');
  const variantId = input.variantId == null ? null : requirePositiveId(input.variantId, 'variant ID');
  const warehouseId = requirePositiveId(input.warehouseId, 'warehouse ID');
  const locationId = input.locationId == null ? null : requirePositiveId(input.locationId, 'location ID');
  const difference = Number(input.difference);
  if (!Number.isSafeInteger(difference) || difference === 0) {
    throw Object.assign(new Error('difference must be a non-zero integer.'), { statusCode: 400 });
  }
  const performedById = requirePositiveId(input.performedById, 'user ID');
  await validateStockTarget({ productId, variantId, warehouseId, locationId }, transaction);

  const inventoryTransaction = await createTransaction({
    transactionType: 'STOCK_ADJUSTMENT',
    referenceNumber: input.referenceNumber,
    idempotencyKey,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    createdById: performedById,
    notes: input.notes,
  }, transaction);

  const item = await InventoryTransactionItem.create({
    transactionId: inventoryTransaction.id,
    productId,
    variantId,
    warehouseId,
    locationId,
    batchId: input.batchId || null,
    quantityIn: difference > 0 ? difference : 0,
    quantityOut: difference < 0 ? Math.abs(difference) : 0,
    unitCost: Number(input.unitCost ?? 0),
  }, { transaction });

  const balance = await findOrCreateBalance({
    productId,
    variantId,
    warehouseId,
    locationId,
  }, transaction);
  if (
    difference < 0 &&
    getAvailableQuantity(balance) < Math.abs(difference)
  ) {
    throw Object.assign(new Error('Insufficient available stock for adjustment.'), { statusCode: 409 });
  }

  balance.quantityOnHand += difference;
  await balance.save({ transaction });

  if (input.batchId) {
    const batch = await InventoryBatch.findByPk(input.batchId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (
      !batch ||
      batch.productId !== productId ||
      batch.variantId !== (variantId ?? null) ||
      batch.warehouseId !== warehouseId
    ) {
      throw Object.assign(new Error('Batch does not belong to the adjustment stock position.'), { statusCode: 400 });
    }
    if (difference > 0) batch.quantityReceived += difference;
    batch.quantityRemaining += difference;
    if (batch.quantityRemaining < 0 || batch.quantityRemaining > batch.quantityReceived) {
      throw Object.assign(new Error('Adjustment would make the batch quantity invalid.'), { statusCode: 409 });
    }
    await batch.save({ transaction });
  }

  await createLedgerEntry({
    transactionId: inventoryTransaction.id,
    transactionItemId: item.id,
    transactionReference: inventoryTransaction.referenceNumber,
    movementType: difference > 0 ? 'ADJUSTMENT_INCREASE' : 'ADJUSTMENT_DECREASE',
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
  }, transaction);

  await inventoryTransaction.update({
    status: 'POSTED',
    postedById: performedById,
    postedAt: new Date(),
  }, { transaction });
  invalidateAvailabilityCacheAfterCommit(transaction);
  return { duplicate: false, transaction: inventoryTransaction, balance };
});

const transferStock = async (input) => sequelize.transaction(async (transaction) => {
  const idempotencyKey = input.idempotencyKey || null;
  const existing = await findIdempotentTransaction(idempotencyKey, transaction);
  if (existing) return { duplicate: true, transaction: existing };

  const productId = requirePositiveId(input.productId, 'product ID');
  const variantId = input.variantId == null ? null : requirePositiveId(input.variantId, 'variant ID');
  const sourceWarehouseId = requirePositiveId(input.sourceWarehouseId, 'source warehouse ID');
  const destinationWarehouseId = requirePositiveId(input.destinationWarehouseId, 'destination warehouse ID');
  const sourceLocationId = input.sourceLocationId == null ? null : requirePositiveId(input.sourceLocationId, 'source location ID');
  const destinationLocationId = input.destinationLocationId == null ? null : requirePositiveId(input.destinationLocationId, 'destination location ID');
  const quantity = toInteger(input.quantity, 'quantity');
  if (quantity === 0) throw Object.assign(new Error('quantity must be greater than zero.'), { statusCode: 400 });
  if (sourceWarehouseId === destinationWarehouseId) {
    throw Object.assign(new Error('Source and destination warehouses must differ.'), { statusCode: 400 });
  }
  const performedById = requirePositiveId(input.performedById, 'user ID');

  await validateStockTarget({
    productId,
    variantId,
    warehouseId: sourceWarehouseId,
    locationId: sourceLocationId,
  }, transaction);
  await validateStockTarget({
    productId,
    variantId,
    warehouseId: destinationWarehouseId,
    locationId: destinationLocationId,
  }, transaction);

  const inventoryTransaction = await createTransaction({
    transactionType: 'STOCK_TRANSFER',
    referenceNumber: input.referenceNumber,
    idempotencyKey,
    sourceType: input.sourceType,
    sourceId: input.sourceId,
    createdById: performedById,
    notes: input.notes,
  }, transaction);

  const sourceItem = await InventoryTransactionItem.create({
    transactionId: inventoryTransaction.id,
    productId,
    variantId,
    warehouseId: sourceWarehouseId,
    locationId: sourceLocationId,
    quantityIn: 0,
    quantityOut: quantity,
  }, { transaction });
  const destinationItem = await InventoryTransactionItem.create({
    transactionId: inventoryTransaction.id,
    productId,
    variantId,
    warehouseId: destinationWarehouseId,
    locationId: destinationLocationId,
    quantityIn: quantity,
    quantityOut: 0,
  }, { transaction });

  const sourceBalance = await findOrCreateBalance({
    productId,
    variantId,
    warehouseId: sourceWarehouseId,
    locationId: sourceLocationId,
  }, transaction);
  const available = getAvailableQuantity(sourceBalance);
  if (available < quantity) {
    throw Object.assign(new Error('Insufficient available stock at source warehouse.'), { statusCode: 409 });
  }

  let remaining = quantity;
  const sourceBatches = await InventoryBatch.findAll({
    where: {
      productId,
      variantId: variantId ?? null,
      warehouseId: sourceWarehouseId,
      ...(sourceLocationId == null ? {} : { locationId: sourceLocationId }),
      quantityRemaining: { [Op.gt]: 0 },
      status: 'ACTIVE',
    },
    order: [['receivedAt', 'ASC'], ['id', 'ASC']],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  for (const batch of sourceBatches) {
    if (remaining === 0) break;
    const allocated = Math.min(remaining, batch.quantityRemaining);
    batch.quantityRemaining -= allocated;
    await batch.save({ transaction });
    remaining -= allocated;
  }
  if (remaining > 0 && sourceBatches.length > 0) {
    throw Object.assign(new Error('Source batch quantities do not reconcile with available stock.'), { statusCode: 409 });
  }

  sourceBalance.quantityOnHand -= quantity;
  await sourceBalance.save({ transaction });

  const destinationBalance = await findOrCreateBalance({
    productId,
    variantId,
    warehouseId: destinationWarehouseId,
    locationId: destinationLocationId,
  }, transaction);
  destinationBalance.quantityOnHand += quantity;
  await destinationBalance.save({ transaction });

  await createLedgerEntry({
    transactionId: inventoryTransaction.id,
    transactionItemId: sourceItem.id,
    transactionReference: inventoryTransaction.referenceNumber,
    movementType: 'TRANSFER_OUT',
    productId,
    variantId,
    warehouseId: sourceWarehouseId,
    locationId: sourceLocationId,
    quantityIn: 0,
    quantityOut: quantity,
    balanceAfter: sourceBalance.quantityOnHand,
    reason: input.notes,
    performedById,
  }, transaction);
  await createLedgerEntry({
    transactionId: inventoryTransaction.id,
    transactionItemId: destinationItem.id,
    transactionReference: inventoryTransaction.referenceNumber,
    movementType: 'TRANSFER_IN',
    productId,
    variantId,
    warehouseId: destinationWarehouseId,
    locationId: destinationLocationId,
    quantityIn: quantity,
    quantityOut: 0,
    balanceAfter: destinationBalance.quantityOnHand,
    reason: input.notes,
    performedById,
  }, transaction);

  await inventoryTransaction.update({
    status: 'POSTED',
    postedById: performedById,
    postedAt: new Date(),
  }, { transaction });
  invalidateAvailabilityCacheAfterCommit(transaction);
  return { duplicate: false, transaction: inventoryTransaction, sourceBalance, destinationBalance };
});

const reverseTransactionInTransaction = async (input, transaction) => {
  const matchers = [];
  if (input.transactionId) {
    matchers.push({ id: Number(input.transactionId) });
  }
  if (input.referenceNumber) {
    matchers.push({ referenceNumber: input.referenceNumber });
  }
  if (input.idempotencyKey) {
    matchers.push({ idempotencyKey: input.idempotencyKey });
  }
  if (matchers.length === 0) {
    throw Object.assign(
      new Error('An inventory transaction ID, reference number, or idempotency key is required.'),
      { statusCode: 400 },
    );
  }
  const original = await InventoryTransaction.findOne({
    where: matchers.length === 1 ? matchers[0] : { [Op.or]: matchers },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
  if (!original) {
    throw Object.assign(new Error('Inventory transaction not found.'), { statusCode: 404 });
  }
  if (original.status === 'REVERSED') {
    throw Object.assign(new Error('Inventory transaction is already reversed.'), { statusCode: 409 });
  }
  if (original.status !== 'POSTED') {
    throw Object.assign(new Error('Only posted inventory transactions can be reversed.'), { statusCode: 409 });
  }

  const reversalKey = input.idempotencyKey
    ? `reversal:${input.idempotencyKey}`
    : `reversal:${original.referenceNumber}:${Date.now()}`;
  const existing = await findIdempotentTransaction(reversalKey, transaction);
  if (existing) return { duplicate: true, transaction: existing };

  const performedById = requirePositiveId(input.performedById, 'user ID');
  const reversal = await createTransaction({
    transactionType: 'REVERSAL',
    referenceNumber: input.referenceNumber
      ? `REV-${input.referenceNumber}`
      : `REV-${original.referenceNumber}`,
    idempotencyKey: reversalKey,
    sourceType: 'InventoryTransaction',
    sourceId: original.id,
    createdById: performedById,
    notes: input.notes,
  }, transaction);

  const ledgerEntries = await InventoryLedger.findAll({
    where: { transactionId: original.id },
    order: [['id', 'ASC']],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  for (const ledger of ledgerEntries) {
    const balance = await findOrCreateBalance({
      productId: ledger.productId,
      variantId: ledger.variantId,
      warehouseId: ledger.warehouseId,
      locationId: ledger.locationId,
    }, transaction);

    if (ledger.quantityIn > 0) {
      if (balance.quantityOnHand < ledger.quantityIn) {
        throw Object.assign(new Error('Reversal would make inventory negative.'), { statusCode: 409 });
      }
      balance.quantityOnHand -= ledger.quantityIn;
    } else if (ledger.quantityOut > 0) {
      balance.quantityOnHand += ledger.quantityOut;
    } else {
      continue;
    }
    await balance.save({ transaction });

    if (ledger.batchId) {
      const batch = await InventoryBatch.findByPk(ledger.batchId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (batch) {
        if (ledger.quantityIn > 0) {
          batch.quantityRemaining -= ledger.quantityIn;
          if (batch.quantityRemaining < 0) {
            throw Object.assign(new Error('Reversal would make the batch negative.'), { statusCode: 409 });
          }
        } else if (ledger.quantityOut > 0) {
          batch.quantityRemaining += ledger.quantityOut;
          if (batch.quantityRemaining > batch.quantityReceived) {
            throw Object.assign(new Error('Reversal would exceed the batch received quantity.'), { statusCode: 409 });
          }
        }
        await batch.save({ transaction });
      }
    }

    await createLedgerEntry({
      transactionId: reversal.id,
      transactionItemId: ledger.transactionItemId,
      transactionReference: reversal.referenceNumber,
      movementType: 'REVERSAL',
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
    }, transaction);

  }

  await original.update({ status: 'REVERSED' }, { transaction });
  await reversal.update({
    status: 'POSTED',
    postedById: performedById,
    postedAt: new Date(),
  }, { transaction });
  invalidateAvailabilityCacheAfterCommit(transaction);
  return { duplicate: false, transaction: reversal };
};

const reverseTransaction = async (input) => input.transaction
  ? reverseTransactionInTransaction(input, input.transaction)
  : sequelize.transaction((transaction) =>
    reverseTransactionInTransaction(input, transaction));

const getStockBalance = async ({
  productId,
  variantId,
  warehouseId,
  locationId,
}) => {
  const where = {};
  if (productId != null) where.productId = requirePositiveId(productId, 'product ID');
  if (variantId != null) where.variantId = requirePositiveId(variantId, 'variant ID');
  if (warehouseId != null) where.warehouseId = requirePositiveId(warehouseId, 'warehouse ID');
  if (locationId != null) where.locationId = requirePositiveId(locationId, 'location ID');

  return InventoryBalance.findAll({
    where,
    include: [
      { model: Product, as: 'product' },
      { model: ProductVariant, as: 'variant', required: false },
      { model: Warehouse, as: 'warehouse' },
      { model: WarehouseLocation, as: 'location', required: false },
    ],
  });
};

const getPublicAvailability = async ({
  productId,
  variantIds = null,
  warehouseIds,
}) => {
  const safeProductId = requirePositiveId(productId, 'product ID');
  if (!Array.isArray(warehouseIds) || warehouseIds.length === 0) {
    throw Object.assign(
      new Error('Storefront warehouse scope is not configured.'),
      { statusCode: 503 },
    );
  }

  const safeWarehouseIds = [...new Set(
    warehouseIds.map((id) => requirePositiveId(id, 'warehouse ID')),
  )];
  const where = {
    productId: safeProductId,
    warehouseId: { [Op.in]: safeWarehouseIds },
    variantId: null,
  };

  if (variantIds !== null) {
    if (!Array.isArray(variantIds)) {
      throw Object.assign(new Error('Variant IDs must be an array.'), {
        statusCode: 400,
      });
    }
    if (variantIds.length === 0) return new Map();
    where.variantId = {
      [Op.in]: [...new Set(
        variantIds.map((id) => requirePositiveId(id, 'variant ID')),
      )],
    };
  }

  const balances = await InventoryBalance.findAll({
    attributes: [
      'variantId',
      'quantityOnHand',
      'quantityReserved',
      'quantityDamaged',
    ],
    where,
    include: [
      {
        model: Warehouse,
        as: 'warehouse',
        attributes: [],
        where: { isActive: true },
        required: true,
      },
    ],
    raw: true,
  });

  return balances.reduce((availability, balance) => {
    const variantId = balance.variantId === null
      ? null
      : Number(balance.variantId);
    availability.set(
      variantId,
      (availability.get(variantId) || 0) + getAvailableQuantity(balance),
    );
    return availability;
  }, new Map());
};

const getAvailableStockByProductIds = async (productIds) => {
  const safeProductIds = [...new Set(
    productIds.map((id) => requirePositiveId(id, 'product ID')),
  )];
  if (!safeProductIds.length) return new Map();

  const balances = await InventoryBalance.findAll({
    where: { productId: { [Op.in]: safeProductIds } },
    attributes: [
      'productId',
      'quantityOnHand',
      'quantityReserved',
      'quantityDamaged',
    ],
  });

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
    throw Object.assign(
      new Error('Storefront warehouse scope is not configured.'),
      { statusCode: 503 },
    );
  }

  const safeWarehouseIds = [...new Set(
    warehouseIds.map((id) => requirePositiveId(id, 'warehouse ID')),
  )];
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
      replacements: { warehouseIds: safeWarehouseIds },
      type: sequelize.QueryTypes.SELECT,
    },
  );

  return rows.map((row) => Number(row.productId));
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
  if (productId != null) where.productId = requirePositiveId(productId, 'product ID');
  if (variantId != null) where.variantId = requirePositiveId(variantId, 'variant ID');
  if (warehouseId != null) where.warehouseId = requirePositiveId(warehouseId, 'warehouse ID');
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
  const offset = (safePage - 1) * safeLimit;

  const { count, rows } = await InventoryLedger.findAndCountAll({
    where,
    order: [['createdAt', 'DESC'], ['id', 'DESC']],
    limit: safeLimit,
    offset,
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
