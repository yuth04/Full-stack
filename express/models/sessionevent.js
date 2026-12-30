'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class SessionEvent extends Model {
    static associate(models) {
      SessionEvent.belongsTo(models.Session, {
        foreignKey: 'sessionId',
        as: 'session',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });

      SessionEvent.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    }
  }

  SessionEvent.init(
    {
      sessionId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      eventType: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      ipAddress: {
        type: DataTypes.STRING(45),
        allowNull: true,
      },
      userAgent: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'SessionEvent',
      tableName: 'SessionEvents',
      timestamps: true,
      updatedAt: false,
    }
  );

  return SessionEvent;
};