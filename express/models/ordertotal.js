"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class OrderTotal extends Model {
    static associate(models) {
      OrderTotal.belongsTo(models.Order, {
        foreignKey: "orderId",
        as: "order",
      });
    }
  }

  OrderTotal.init(
    {
      orderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      subtotal: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: { min: 0 },
      },
      discountAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      taxAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      shippingFee: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      totalAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: { min: 0 },
      },
      currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
        defaultValue: "USD",
        validate: {
          isIn: [["USD"]],
        },
      },
    },
    {
      sequelize,
      modelName: "OrderTotal",
      tableName: "OrderTotals",
      timestamps: true,
      indexes: [{ unique: true, fields: ["orderId"] }],
    },
  );

  return OrderTotal;
};
