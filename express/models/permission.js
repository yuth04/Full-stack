'use strict';
const { Model } = require('sequelize');
const { formatPhnomPenh } = require('../src/utils/formatDate')

module.exports = (sequelize, DataTypes) => {
  class Permission extends Model {
    static associate(models) {
      Permission.belongsToMany(models.Role, {
        through: 'RolePermissions',
        foreignKey: 'permissionId',
        otherKey: 'roleId',
        as: 'roles',
      });
    }
  }
  Permission.init(
    {
      name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      description: DataTypes.STRING(255),
      createdAt: { type: DataTypes.DATE, get() { return formatPhnomPenh(this.getDataValue('createdAt')); } },
      updatedAt: { type: DataTypes.DATE, get() { return formatPhnomPenh(this.getDataValue('updatedAt')); } },
    },
    { sequelize, modelName: 'Permission', tableName: 'Permissions' }
  );
  return Permission;
};