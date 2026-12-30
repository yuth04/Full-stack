'use strict';
const { Model } = require('sequelize');
const { formatPhnomPenh } = require('../src/utils/formatDate')
module.exports = (sequelize, DataTypes) => {
  class LaptopSpecification extends Model {
    static associate(models) {
      LaptopSpecification.belongsTo(models.Product, {
        foreignKey: 'productId',
        as: 'product',
      });
    }
  }

  LaptopSpecification.init(
    {
      productId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
      processor: DataTypes.STRING(150),
      generation: DataTypes.STRING(100),
      ram: DataTypes.STRING(100),
      storage: DataTypes.STRING(150),
      gpu: DataTypes.STRING(150),
      displaySize: DataTypes.STRING(50),
      resolution: DataTypes.STRING(100),
      refreshRate: DataTypes.STRING(50),
      battery: DataTypes.STRING(100),
      operatingSystem: DataTypes.STRING(100),
      operatingSystem: DataTypes.STRING(50),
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
      modelName: 'LaptopSpecification',
      tableName: 'LaptopSpecifications',
    }
  );

  return LaptopSpecification;
};