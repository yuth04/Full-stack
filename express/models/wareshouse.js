
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Warehouse extends Model {
    static associate(models) {
      Warehouse.hasMany(models.WarehouseLocation, {
        foreignKey: 'warehouseId',
        as: 'locations',
      });

      Warehouse.hasMany(models.InventoryBatch, {
        foreignKey: 'warehouseId',
        as: 'batches',
      });

      Warehouse.hasMany(models.InventoryBalance, {
        foreignKey: 'warehouseId',
        as: 'inventoryBalances',
      });
    }
  }

  Warehouse.init(
    {
      code: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      phone: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING(150),
        allowNull: true,
        validate: {
          isEmail: true,
        },
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      isDefault: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: 'Warehouse',
      tableName: 'Warehouses',
    }
  );

  return Warehouse;
};
