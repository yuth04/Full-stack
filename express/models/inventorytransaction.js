'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class InventoryTransaction extends Model {
    static associate(models) {
      InventoryTransaction.hasMany(models.InventoryTransactionItem, {
        foreignKey: 'transactionId',
        as: 'items',
      });
      InventoryTransaction.hasMany(models.InventoryLedger, {
        foreignKey: 'transactionId',
        as: 'ledgerEntries',
      });
      InventoryTransaction.belongsTo(models.User, {
        foreignKey: 'createdById',
        as: 'createdBy',
      });
      InventoryTransaction.belongsTo(models.User, {
        foreignKey: 'postedById',
        as: 'postedBy',
      });
    }
  }

  InventoryTransaction.init(
    {
      referenceNumber: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      transactionType: {
        type: DataTypes.STRING(40),
        allowNull: false,
      },
      status: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: 'DRAFT',
      },
      idempotencyKey: {
        type: DataTypes.STRING(150),
        allowNull: true,
        unique: true,
      },
      sourceType: DataTypes.STRING(50),
      sourceId: DataTypes.INTEGER,
      createdById: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      postedById: DataTypes.INTEGER,
      postedAt: DataTypes.DATE,
      notes: DataTypes.TEXT,
    },
    {
      sequelize,
      modelName: 'InventoryTransaction',
      tableName: 'InventoryTransactions',
      indexes: [
        { fields: ['referenceNumber'], unique: true },
        { fields: ['idempotencyKey'], unique: true },
        { fields: ['transactionType'] },
        { fields: ['status'] },
        { fields: ['sourceType', 'sourceId'] },
      ],
    },
  );

  return InventoryTransaction;
};
