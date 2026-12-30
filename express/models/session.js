'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Session extends Model {
    static associate(models) {
      Session.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });

      Session.hasMany(models.SessionEvent, {
        foreignKey: 'sessionId',
        as: 'events',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    }
  }

  Session.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      refreshTokenJtiHash: DataTypes.STRING,
      deviceName: DataTypes.STRING,
      deviceType: DataTypes.STRING,
      browser: DataTypes.STRING,
      operatingSystem: DataTypes.STRING,
      status: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'active',
      },
      lastActiveAt: DataTypes.DATE,
      expiresAt: DataTypes.DATE,
      revokedAt: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: 'Session',
    }
  );

  return Session;
};