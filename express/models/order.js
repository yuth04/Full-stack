"use strict";

const { Model } = require("sequelize");
const { formatPhnomPenh } = require('../src/utils/formatDate')
module.exports = (sequelize, DataTypes) => {
  class Order extends Model {
    static associate(models) {
      Order.hasMany(models.OrderItem, {
        foreignKey: "orderId",
        as: "items",
      });

      Order.hasMany(models.OrderAddress, {
        foreignKey: "orderId",
        as: "addresses",
      });

      Order.hasOne(models.OrderTotal, {
        foreignKey: "orderId",
        as: "totals",
      });

      Order.hasMany(models.Payment, {
        foreignKey: "orderId",
        as: "payments",
      });

      if (models.User) {
        Order.belongsTo(models.User, {
          foreignKey: "customerId",
          as: "customer",
        });

        Order.belongsTo(models.User, {
          foreignKey: "cashierId",
          as: "cashier",
        });
      }

      if (models.Warehouse) {
        Order.belongsTo(models.Warehouse, {
          foreignKey: "warehouseId",
          as: "warehouse",
        });
      }
    }

    get createdAt() {
      return formatPhnomPenh(this.getDataValue("createdAt"));
    }

    get updatedAt() {
      return formatPhnomPenh(this.getDataValue("updatedAt"));
    }
  }

  Order.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      orderNumber: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },

      customerId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      cashierId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      warehouseId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      idempotencyKey: {
        type: DataTypes.STRING(150),
        allowNull: true,
        unique: true,
      },

      idempotencyHash: {
        type: DataTypes.STRING(64),
        allowNull: true,
      },

      orderType: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "pos",
        validate: {
          isIn: [["pos", "online"]],
        },
      },

      status: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "pending",
        validate: {
          isIn: [[
            "pending",
            "processing",
            "completed",
            "cancelled",
          ]],
        },
      },

      paymentStatus: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "unpaid",
        validate: {
          isIn: [[
            "unpaid",
            "partially_paid",
            "paid",
            "refunded",
            "partially_refunded",
          ]],
        },
      },

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Order",
      tableName: "Orders",
      timestamps: true,
    }
  );

  return Order;
};