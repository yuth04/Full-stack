'use strict';

const { Op } = require('sequelize');
const {
  sequelize,
  Warehouse,
  WarehouseLocation,
  InventoryBalance,
  InventoryLedger,
  Product,
  ProductVariant,
} = require('../../../models');
const inventoryService = require('../../services/inventory/inventoryService');

const getPagination = (req) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  return { page, limit, offset: (page - 1) * limit };
};

const sendError = (res, error, message) => {
  if (error.statusCode) {
    return res.status(error.statusCode).json({ success: false, message: error.message });
  }
  console.error(message, error);
  return res.status(500).json({ success: false, message });
};

const getOverview = async (req, res) => {
  try {
    const warehouseId = req.query.warehouseId ? Number(req.query.warehouseId) : null;
    const balanceWhere = warehouseId ? { warehouseId } : {};
    const ledgerWhere = warehouseId ? { warehouseId } : {};

    const [totals, warehouses, lowStockRows, recentLedger, recentTransactions] = await Promise.all([
      InventoryBalance.findAll({
        where: balanceWhere,
        attributes: ['quantityOnHand', 'quantityReserved', 'quantityDamaged', 'reorderLevel'],
      }),
      Warehouse.count({ where: { isActive: true } }),
      sequelize.query(
        `SELECT COUNT(*)::int AS count
         FROM "InventoryBalances"
         WHERE "quantityOnHand" <= "reorderLevel"
         ${warehouseId ? 'AND "warehouseId" = :warehouseId' : ''}`,
        { replacements: warehouseId ? { warehouseId } : {}, type: sequelize.QueryTypes.SELECT },
      ),
      InventoryLedger.findAll({
        where: ledgerWhere,
        order: [['createdAt', 'DESC'], ['id', 'DESC']],
        limit: 10,
        include: [
          { model: Product, as: 'product', attributes: ['id', 'productName'] },
          { model: ProductVariant, as: 'variant', attributes: ['id', 'variantName', 'sku'], required: false },
          { model: Warehouse, as: 'warehouse', attributes: ['id', 'name', 'code'] },
        ],
      }),
      sequelize.models.InventoryTransaction.count({
        where: { status: 'POSTED' },
      }),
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
      message: 'Inventory overview fetched successfully.',
      data: {
        activeWarehouses: warehouses,
        quantityOnHand: summary.onHand,
        quantityReserved: summary.reserved,
        quantityDamaged: summary.damaged,
        lowStockPositions: lowStockRows[0]?.count || 0,
        postedTransactions: recentTransactions,
        recentLedger,
      },
    });
  } catch (error) {
    return sendError(res, error, 'Failed to fetch inventory overview.');
  }
};

const getBalances = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req);
    const where = {};
    if (req.query.warehouseId) where.warehouseId = Number(req.query.warehouseId);
    if (req.query.productId) where.productId = Number(req.query.productId);
    if (req.query.search) {
      const search = String(req.query.search).trim();
      if (search) {
        const products = await Product.findAll({
          attributes: ['id'],
          where: {
            [Op.or]: [
              { productName: { [Op.iLike]: `%${search}%` } },
            ]
          },
        });
        if (products.length) {
          where.productId = { [Op.in]: products.map((product) => product.id) };
        } else {
          where.productId = -1;
        }
      }
    }

    const { count, rows } = await InventoryBalance.findAndCountAll({
      where,
      include: [
        { model: Product, as: 'product', attributes: ['id', 'productName', 'image'] },
        { model: ProductVariant, as: 'variant', attributes: ['id', 'variantName', 'sku'], required: false },
        { model: Warehouse, as: 'warehouse', attributes: ['id', 'name', 'code'] },
        { model: WarehouseLocation, as: 'location', attributes: ['id', 'name', 'code'], required: false },
      ],
      distinct: true,
      limit,
      offset,
      order: [['updatedAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      message: 'Inventory balances fetched successfully.',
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
    return sendError(res, error, 'Failed to fetch inventory balances.');
  }
};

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
      message: 'Inventory ledger fetched successfully.',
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
    return sendError(res, error, 'Failed to fetch inventory ledger.');
  }
};

const listWarehouses = async (req, res) => {
  try {
    const warehouses = await Warehouse.findAll({
      where: req.query.activeOnly === 'true' ? { isActive: true } : undefined,
      include: [
        { model: WarehouseLocation, as: 'locations', where: undefined, required: false },
      ],
      order: [['isDefault', 'DESC'], ['name', 'ASC']],
    });
    return res.status(200).json({
      success: true,
      message: 'Warehouses fetched successfully.',
      data: warehouses,
    });
  } catch (error) {
    return sendError(res, error, 'Failed to fetch warehouses.');
  }
};

const createWarehouse = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const body = req.body || {};
    if (!String(body.code || '').trim() || !String(body.name || '').trim()) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: 'Warehouse code and name are required.' });
    }
    if (body.isDefault === true) {
      await Warehouse.update({ isDefault: false }, { where: {}, transaction });
    }
    const warehouse = await Warehouse.create({
      code: String(body.code).trim().toUpperCase(),
      name: String(body.name).trim(),
      address: body.address || null,
      phone: body.phone || null,
      email: body.email || null,
      isActive: body.isActive !== false,
      isDefault: body.isDefault === true,
    }, { transaction });
    await transaction.commit();
    return res.status(201).json({
      success: true,
      message: 'Warehouse created successfully.',
      data: warehouse,
    });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();
    return sendError(res, error, 'Failed to create warehouse.');
  }
};

const updateWarehouse = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const warehouse = await Warehouse.findByPk(req.params.id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!warehouse) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Warehouse not found.' });
    }
    if (req.body.isDefault === true) {
      await Warehouse.update({ isDefault: false }, { where: {}, transaction });
    }
    await warehouse.update({
      ...(req.body.code !== undefined ? { code: String(req.body.code).trim().toUpperCase() } : {}),
      ...(req.body.name !== undefined ? { name: String(req.body.name).trim() } : {}),
      ...(req.body.address !== undefined ? { address: req.body.address || null } : {}),
      ...(req.body.phone !== undefined ? { phone: req.body.phone || null } : {}),
      ...(req.body.email !== undefined ? { email: req.body.email || null } : {}),
      ...(req.body.isActive !== undefined ? { isActive: req.body.isActive === true } : {}),
      ...(req.body.isDefault !== undefined ? { isDefault: req.body.isDefault === true } : {}),
    }, { transaction });
    await transaction.commit();
    return res.status(200).json({
      success: true,
      message: 'Warehouse updated successfully.',
      data: warehouse,
    });
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();
    return sendError(res, error, 'Failed to update warehouse.');
  }
};

const receiveStock = async (req, res) => {
  try {
    const result = await inventoryService.receiveStock({
      ...req.body,
      performedById: req.user.id,
    });
    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate ? 'Stock receiving was already posted.' : 'Stock received successfully.',
      data: result,
    });
  } catch (error) {
    return sendError(res, error, 'Failed to receive stock.');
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
      message: result.duplicate ? 'Stock adjustment was already posted.' : 'Stock adjusted successfully.',
      data: result,
    });
  } catch (error) {
    return sendError(res, error, 'Failed to adjust stock.');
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
