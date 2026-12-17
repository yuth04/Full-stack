'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class InventoryTransactionItem extends Model {
    static associate(models) {
      InventoryTransactionItem.belongsTo(models.InventoryTransaction, {
        foreignKey: 'transactionId',
        as: 'transaction',
      });
      InventoryTransactionItem.belongsTo(models.Product, {
        foreignKey: 'productId',
        as: 'product',
      });
      InventoryTransactionItem.belongsTo(models.ProductVariant, {
        foreignKey: 'variantId',
        as: 'variant',
      });
      InventoryTransactionItem.belongsTo(models.Warehouse, {
        foreignKey: 'warehouseId',
        as: 'warehouse',
      });
      InventoryTransactionItem.belongsTo(models.WarehouseLocation, {
        foreignKey: 'locationId',
        as: 'location',
      });
      InventoryTransactionItem.belongsTo(models.InventoryBatch, {
        foreignKey: 'batchId',
        as: 'batch',
      });
      InventoryTransactionItem.hasMany(models.InventoryLedger, {
        foreignKey: 'transactionItemId',
        as: 'ledgerEntries',
      });
    }
  }

  InventoryTransactionItem.init(
    {
      transactionId: { type: DataTypes.INTEGER, allowNull: false },
      productId: { type: DataTypes.INTEGER, allowNull: false },
      variantId: DataTypes.INTEGER,
      warehouseId: { type: DataTypes.INTEGER, allowNull: false },
      locationId: DataTypes.INTEGER,
      batchId: DataTypes.INTEGER,
      quantityIn: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      quantityOut: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      unitCost: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      notes: DataTypes.TEXT,
    },
    {
      sequelize,
      modelName: 'InventoryTransactionItem',
      tableName: 'InventoryTransactionItems',
      indexes: [
        { fields: ['transactionId'] },
        { fields: ['productId', 'variantId'] },
        { fields: ['warehouseId', 'locationId'] },
        { fields: ['batchId'] },
      ],
    },
  );

  return InventoryTransactionItem;
};
