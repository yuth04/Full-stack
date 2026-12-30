'use strict';
const { Model } = require('sequelize');
const { formatPhnomPenh } = require('../src/utils/formatDate')
module.exports = (sequelize, DataTypes) => {
  class InventoryBatch extends Model {
    static associate(models) {
      InventoryBatch.belongsTo(models.Product, {
        foreignKey: 'productId',
        as: 'product',
      });
      InventoryBatch.belongsTo(models.ProductVariant, {
        foreignKey: 'variantId',
        as: 'variant',
      });
      InventoryBatch.belongsTo(models.Warehouse, {
        foreignKey: 'warehouseId',
        as: 'warehouse',
      });
      InventoryBatch.belongsTo(models.WarehouseLocation, {
        foreignKey: 'locationId',
        as: 'location',
      });
      InventoryBatch.hasMany(models.InventoryLedger, {
        foreignKey: 'batchId',
        as: 'ledgerEntries',
      });
    }
  }

  InventoryBatch.init(
    {
      productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      variantId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      warehouseId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      locationId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      supplierId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      receiptItemId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      expiryDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'ACTIVE',
      },
      batchNumber: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true,
      },
      quantityReceived: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 0 },
      },
      quantityRemaining: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          min: 0,
          isNoGreaterThanReceived(value) {
            if (value > this.quantityReceived) {
              throw new Error('quantityRemaining cannot exceed quantityReceived');
            }
          },
        },
      },
      costPrice: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      receivedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      createdAt: {
        type: DataTypes.DATE,
        get() { return formatPhnomPenh(this.getDataValue('createdAt')); },
      },
      updatedAt: {
        type: DataTypes.DATE,
        get() { return formatPhnomPenh(this.getDataValue('updatedAt')); },
      },
    },
    {
      sequelize,
      modelName: 'InventoryBatch',
      tableName: 'InventoryBatches',
    }
  );

  return InventoryBatch;
};
