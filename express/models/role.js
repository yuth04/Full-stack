'use strict';
const { Model } = require('sequelize');
const { formatPhnomPenh } = require('../src/utils/formatDate')

module.exports = (sequelize, DataTypes) => {
  class Role extends Model {
    static associate(models) {
      Role.hasMany(models.User, { foreignKey: 'roleId', as: 'users' });
      Role.belongsToMany(models.Permission, {
        through: 'RolePermissions',
        foreignKey: 'roleId',
        otherKey: 'permissionId',
        as: 'permissions',
      });
    }
  }
  Role.init(
    {
      name: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      description: DataTypes.STRING(255),
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      createdAt: { type: DataTypes.DATE, get() { return formatPhnomPenh(this.getDataValue('createdAt')); } },
      updatedAt: { type: DataTypes.DATE, get() { return formatPhnomPenh(this.getDataValue('updatedAt')); } },
    },
    { sequelize, modelName: 'Role', tableName: 'Roles' }
  );
  return Role;
};