'use strict';
const { Model } = require('sequelize');
const { formatPhnomPenh } = require('../src/utils/formatDate')
module.exports = (sequelize, DataTypes) => {
  class Brand extends Model {
    static associate(models) {
      Brand.hasMany(models.Product, {
        foreignKey: 'brandId',
        as:'products'
      });
    }
  }

  Brand.init(
    {
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      slug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      logo: {
        type: DataTypes.STRING,
        allowNull: true,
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
      modelName: 'Brand',
      tableName: 'Brands',
    }
  );

  return Brand;
};