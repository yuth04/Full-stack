'use strict';
const { Model } = require('sequelize');
const { formatPhnomPenh } = require('../src/utils/formatDate')

module.exports = (sequelize, DataTypes) => {
  class ProductVariant extends Model {
    static associate(models) {
      ProductVariant.belongsTo(models.Product, {
        foreignKey: 'productId',
        as: 'product',
      });
      ProductVariant.hasMany(models.ProductSerialNumber, {
        foreignKey: 'variantId',
        as: 'serialNumbers',
      });
      ProductVariant.hasMany(models.InventoryBatch, {
        foreignKey: 'variantId',
        as: 'batches',
      });
      ProductVariant.hasMany(models.InventoryBalance, {
        foreignKey: 'variantId',
        as: 'inventoryBalances',
      });
      ProductVariant.hasMany(models.OrderItem, {
        foreignKey: "variantId",
        as: "orderItems",
      });
    }
  }

  ProductVariant.init(
    {
      productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      variantName: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      sku: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true,
      },
      costPrice: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
      sellingPrice: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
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
      modelName: 'ProductVariant',
      tableName: 'ProductVariants',
    }
  );

  return ProductVariant;
};