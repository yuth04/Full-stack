'use strict';
const { Model } = require('sequelize');
const { formatPhnomPenh } = require('../src/utils/formatDate')
const { findAvailableSlug } = require('../src/utils/slug');
module.exports = (sequelize, DataTypes) => {
  class Category extends Model {
    toJSON() {
      const data = super.toJSON();
      delete data.slug;
      return data;
    }

    static associate(models) {
      Category.hasMany(models.Product, {
        foreignKey: 'categoryId',
        as: 'products',
      });
    }
  }
  Category.init({
    name: DataTypes.STRING,
    slug: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: true,
    },
    description: DataTypes.STRING,
    isActive: DataTypes.BOOLEAN,
    logo: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      get() { return formatPhnomPenh(this.getDataValue('createdAt')); },
    },
    updatedAt: {
      type: DataTypes.DATE,
      get() { return formatPhnomPenh(this.getDataValue('updatedAt')); },
    },
  }, {
    sequelize,
    modelName: 'Category',
  });

  Category.addHook('beforeValidate', 'generateCategorySlug', async (category, options) => {
    if (
      category.isNewRecord &&
      !category.slug &&
      typeof category.name === 'string' &&
      category.name.trim()
    ) {
      category.slug = await findAvailableSlug({
        model: Category,
        value: category.name,
        transaction: options.transaction,
        fallback: 'category',
      });
    }
  });

  return Category;
};