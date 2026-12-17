
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class InventoryBalance extends Model {
    static associate(models) {
      InventoryBalance.belongsTo(models.Product, {
        foreignKey: 'productId',
        as: 'product',
      });

      InventoryBalance.belongsTo(models.ProductVariant, {
        foreignKey: 'variantId',
        as: 'variant',
      });

      InventoryBalance.belongsTo(models.Warehouse, {
        foreignKey: 'warehouseId',
        as: 'warehouse',
      });

      InventoryBalance.belongsTo(models.WarehouseLocation, {
        foreignKey: 'locationId',
        as: 'location',
      });
    }
  }

  InventoryBalance.init(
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
      quantityOnHand: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
      quantityReserved: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
      quantityDamaged: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
      reorderLevel: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },
    },
    {
      sequelize,
      modelName: 'InventoryBalance',
      tableName: 'InventoryBalances',
      indexes: [
        { fields: ['productId'] },
        { fields: ['variantId'] },
        { fields: ['warehouseId'] },
        { fields: ['locationId'] },
      ],
    }
  );

  return InventoryBalance;
};
