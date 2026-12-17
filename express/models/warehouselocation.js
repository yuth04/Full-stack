
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class WarehouseLocation extends Model {
    static associate(models) {
      WarehouseLocation.belongsTo(models.Warehouse, {
        foreignKey: 'warehouseId',
        as: 'warehouse',
      });

      WarehouseLocation.belongsTo(models.WarehouseLocation, {
        foreignKey: 'parentLocationId',
        as: 'parent',
      });

      WarehouseLocation.hasMany(models.WarehouseLocation, {
        foreignKey: 'parentLocationId',
        as: 'children',
      });

      WarehouseLocation.hasMany(models.InventoryBatch, {
        foreignKey: 'locationId',
        as: 'batches',
      });

      WarehouseLocation.hasMany(models.InventoryBalance, {
        foreignKey: 'locationId',
        as: 'inventoryBalances',
      });
    }
  }

  WarehouseLocation.init(
    {
      warehouseId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      parentLocationId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      code: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: 'WarehouseLocation',
      tableName: 'WarehouseLocations',
      indexes: [
        {
          unique: true,
          fields: ['warehouseId', 'code'],
        },
      ],
    }
  );

  return WarehouseLocation;
};
