'use strict';
const { Model } = require('sequelize');
const { formatPhnomPenh } = require('../src/utils/formatDate')
const { findAvailableSlug } = require('../src/utils/slug');

module.exports = (sequelize, DataTypes) => {
  class Product extends Model {
    // toJSON() {
    //   const data = super.toJSON();
    //   delete data.slug;
    //   return data;
    // }

    static associate(models) {
      Product.belongsTo(models.Category, {
        foreignKey: 'categoryId',
        as: 'category',
      });
      Product.belongsTo(models.Brand, {
        foreignKey: 'brandId',
        as: 'brand',
      });
      Product.hasMany(models.ProductVariant, {
        foreignKey: 'productId',
        as: 'variants',
      });
      Product.hasOne(models.LaptopSpecification, {
        foreignKey: 'productId',
        as: 'laptopSpecification',
      });
      Product.hasMany(models.ProductImage, {
        foreignKey: 'productId',
        as: 'images',
      });
      Product.hasMany(models.ProductSerialNumber, {
        foreignKey: 'productId',
        as: 'serialNumbers',
      });
      Product.hasMany(models.InventoryBatch, {
        foreignKey: 'productId',
        as: 'batches',
      });
      Product.hasMany(models.InventoryBalance, {
        foreignKey: 'productId',
        as: 'inventoryBalances',
      });
      // Product has many order items
      Product.hasMany(models.OrderItem, {
        foreignKey: "productId",
        as: "orderItems",
      });
    }
  }

  Product.init(
    {
      productName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(200),
        allowNull: false,
        unique: true,
      },
      categoryId: DataTypes.INTEGER,
      brandId: DataTypes.INTEGER,
      description: DataTypes.TEXT,
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      image: DataTypes.STRING,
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
      modelName: 'Product',
      tableName: 'Products',
    }
  );

  Product.addHook('beforeValidate', 'generateProductSlug', async (product, options) => {
    if (
      product.isNewRecord &&
      !product.slug &&
      typeof product.productName === 'string' &&
      product.productName.trim()
    ) {
      product.slug = await findAvailableSlug({
        model: Product,
        value: product.productName,
        transaction: options.transaction,
        fallback: 'product',
      });
    }
  });

  return Product;
};
