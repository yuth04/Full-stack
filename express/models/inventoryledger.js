'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class InventoryLedger extends Model {
    static associate(models) {
      InventoryLedger.belongsTo(models.InventoryTransaction, {
        foreignKey: 'transactionId',
        as: 'transaction',
      });
      InventoryLedger.belongsTo(models.InventoryTransactionItem, {
        foreignKey: 'transactionItemId',
        as: 'transactionItem',
      });
      InventoryLedger.belongsTo(models.Product, {
        foreignKey: 'productId',
        as: 'product',
      });
      InventoryLedger.belongsTo(models.ProductVariant, {
        foreignKey: 'variantId',
        as: 'variant',
      });
      InventoryLedger.belongsTo(models.Warehouse, {
        foreignKey: 'warehouseId',
        as: 'warehouse',
      });
      InventoryLedger.belongsTo(models.WarehouseLocation, {
        foreignKey: 'locationId',
        as: 'location',
      });
      InventoryLedger.belongsTo(models.InventoryBatch, {
        foreignKey: 'batchId',
        as: 'batch',
      });
      InventoryLedger.belongsTo(models.User, {
        foreignKey: 'performedById',
        as: 'performedBy',
      });
      InventoryLedger.belongsTo(models.User, {
        foreignKey: 'approvedById',
        as: 'approvedBy',
      });
      InventoryLedger.belongsTo(models.InventoryLedger, {
        foreignKey: 'reversalOfLedgerId',
        as: 'reversalOf',
      });
    }
  }

  InventoryLedger.init(
    {
      transactionId: { type: DataTypes.INTEGER, allowNull: false },
      transactionItemId: DataTypes.INTEGER,
      transactionReference: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      movementType: {
        type: DataTypes.STRING(40),
        allowNull: false,
      },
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
      balanceAfter: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 0 },
      },
      unitCost: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      reason: DataTypes.TEXT,
      performedById: { type: DataTypes.INTEGER, allowNull: false },
      approvedById: DataTypes.INTEGER,
      reversalOfLedgerId: DataTypes.INTEGER,
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      sequelize,
      modelName: 'InventoryLedger',
      tableName: 'InventoryLedgers',
      updatedAt: false,
      indexes: [
        { fields: ['transactionId'] },
        { fields: ['transactionItemId'] },
        { fields: ['productId', 'variantId'] },
        { fields: ['warehouseId', 'locationId'] },
        { fields: ['batchId'] },
        { fields: ['movementType'] },
        { fields: ['createdAt'] },
      ],
    },
  );

  return InventoryLedger;
};
