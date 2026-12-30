"use strict";

const { Op } = require("sequelize");
const {
    Role,
    Permission,
    User,
    RolePermission,
    sequelize,
} = require("../../../../../models");

const includePermissions = {
    model: Permission,
    as: "permissions",
    attributes: ["id", "name", "description"],
    through: { attributes: [] },
};

const findAll = ({ search } = {}) => {
    const where = search ? { name: { [Op.iLike]: `%${search}%` } } : undefined;
    return Role.findAll({
        where,
        include: [includePermissions],
        order: [["name", "ASC"]],
    });
};

const findByIdWithPermissions = (id, options = {}) =>
    Role.findByPk(id, {
        include: [includePermissions],
        ...options,
    });

const findById = (id, options = {}) => Role.findByPk(id, options);

const findByIdForUpdate = (id, transaction) =>
    Role.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
    });

const create = (data, options = {}) => Role.create(data, options);

const countUsersByRoleId = (roleId, options = {}) =>
    User.count({ where: { roleId }, ...options });

const findPermissionsByIds = (ids, options = {}) =>
    Permission.findAll({
        where: { id: ids },
        attributes: ["id", "name"],
        ...options,
    });

const replaceRolePermissions = async (roleId, permissionIds, transaction) => {
    await RolePermission.destroy({ where: { roleId }, transaction });
    if (permissionIds.length) {
        await RolePermission.bulkCreate(
            permissionIds.map((permissionId) => ({ roleId, permissionId })),
            { transaction },
        );
    }
};

const findUserForUpdate = (userId, transaction) =>
    User.findByPk(userId, {
        attributes: ["id", "firstName", "lastName", "email", "roleId", "isActive"],
        transaction,
        lock: transaction.LOCK.UPDATE,
    });

module.exports = {
    includePermissions,
    findAll,
    findByIdWithPermissions,
    findById,
    findByIdForUpdate,
    create,
    countUsersByRoleId,
    findPermissionsByIds,
    replaceRolePermissions,
    findUserForUpdate,
    sequelize,
};