'use strict';
const { Model } = require('sequelize');
const { formatPhnomPenh } = require('../src/utils/formatDate')

module.exports = (sequelize, DataTypes) => {
  class ProductSerialNumber extends Model {
    static associate(models) {
      ProductSerialNumber.belongsTo(models.Product, {
        foreignKey: 'productId',
        as: 'product',
      });
      ProductSerialNumber.belongsTo(models.ProductVariant, {
        foreignKey: 'variantId',
        as: 'variant',
      });
    }
  }

  ProductSerialNumber.init(
    {
      productId: { type: DataTypes.INTEGER, allowNull: false },
      variantId: { type: DataTypes.INTEGER, allowNull: false },
      serialNumber: { type: DataTypes.STRING(150), allowNull: false, unique: true },
      status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'in_stock' },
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
      modelName: 'ProductSerialNumber',
      tableName: 'ProductSerialNumbers',
    }
  );

  return ProductSerialNumber;
};