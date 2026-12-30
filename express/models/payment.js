"use strict";

const { Model } = require("sequelize");
const { formatPhnomPenh } = require('../src/utils/formatDate')

module.exports = (sequelize, DataTypes) => {
  class Payment extends Model {
    static associate(models) {
      Payment.belongsTo(models.Order, {
        foreignKey: "orderId",
        as: "order",
      });

      if (models.User) {
        Payment.belongsTo(models.User, {
          foreignKey: "receivedBy",
          as: "receiver",
        });
      }

      Payment.belongsTo(models.Payment, {
        foreignKey: "refundOfPaymentId",
        as: "originalPayment",
      });

      Payment.hasMany(models.Payment, {
        foreignKey: "refundOfPaymentId",
        as: "refunds",
      });
    }

    get createdAt() {
      return formatPhnomPenh(this.getDataValue("createdAt"));
    }

    get updatedAt() {
      return formatPhnomPenh(this.getDataValue("updatedAt"));
    }
  }

  Payment.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      orderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      receivedBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      paymentMethod: {
        type: DataTypes.STRING(30),
        allowNull: false,
        validate: {
          isIn: [[
            "cash",
            "qr",
            "bank_transfer",
            "card",
            "other",
          ]],
        },
      },

      paymentType: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "payment",
        validate: {
          isIn: [["payment", "refund"]],
        },
      },

      refundOfPaymentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: {
          min: 0.01,
        },
      },

      currency: {
        type: DataTypes.STRING(3),
        allowNull: false,
        defaultValue: "USD",
        validate: {
          isIn: [["USD", "KHR"]],
        },
      },

      exchangeRate: {
        type: DataTypes.DECIMAL(18, 6),
        allowNull: true,
        validate: {
          min: 0.000001,
        },
      },

      idempotencyKey: {
        type: DataTypes.STRING(150),
        allowNull: true,
        unique: true,
      },

      cashTendered: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
        validate: {
          min: 0,
        },
      },

      changeAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
        validate: {
          min: 0,
        },
      },

      referenceNumber: {
        type: DataTypes.STRING(150),
        allowNull: true,
      },

      status: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "pending",
        validate: {
          isIn: [[
            "pending",
            "completed",
            "failed",
            "cancelled",
            "refunded",
          ]],
        },
      },

      paidAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Payment",
      tableName: "Payments",
      timestamps: true,
      validate: {
        currencyExchangeRate() {
          if (
            this.currency === "KHR" &&
            (this.exchangeRate == null || Number(this.exchangeRate) <= 0)
          ) {
            throw new Error("KHR payments require a positive KHR-per-USD exchange rate.");
          }
          if (this.exchangeRate != null && Number(this.exchangeRate) <= 0) {
            throw new Error("exchangeRate must be positive when provided.");
          }
        },
        cashTenderMatchesPayment() {
          const amount = Number(this.amount);
          const changeAmount = Number(this.changeAmount || 0);
          if (this.paymentType === "refund") {
            if (this.cashTendered != null || changeAmount !== 0) {
              throw new Error("Refund records cannot include cash tender or change.");
            }
            return;
          }
          if (this.paymentMethod === "cash") {
            const tendered = Number(this.cashTendered);
            if (
              (this.status === "completed" && this.cashTendered == null) ||
              (this.cashTendered == null && changeAmount !== 0) ||
              (this.cashTendered != null &&
                (tendered < amount ||
                  Math.round((tendered - amount) * 100) !==
                    Math.round(changeAmount * 100)))
            ) {
              throw new Error("Cash tender and change must reconcile with the payment amount.");
            }
            return;
          }
          if (
            this.paymentMethod !== "cash" &&
            (this.cashTendered != null || changeAmount !== 0)
          ) {
            throw new Error("Cash tender and change are only allowed for cash payments.");
          }
        },
        refundReferencesOriginalPayment() {
          if (
            (this.paymentType === "refund" && this.refundOfPaymentId == null) ||
            (this.paymentType === "payment" && this.refundOfPaymentId != null)
          ) {
            throw new Error("Refund records must reference their original payment.");
          }
        },
      },
    }
  );

  return Payment;
};