"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class OrderAddress extends Model {
    static associate(models) {
      OrderAddress.belongsTo(models.Order, {
        foreignKey: "orderId",
        as: "order",
      });
    }
  }

  OrderAddress.init(
    {
      orderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      addressType: {
        type: DataTypes.STRING(20),
        allowNull: false,
        validate: {
          isIn: [["billing", "shipping"]],
        },
      },
      recipientName: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      address: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      city: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      state: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      postalCode: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      country: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      deliveryNotes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "OrderAddress",
      tableName: "OrderAddresses",
      timestamps: true,
      indexes: [{ unique: true, fields: ["orderId", "addressType"] }],
    },
  );

  return OrderAddress;
};
