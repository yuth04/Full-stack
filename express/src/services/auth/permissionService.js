"use strict";

const { Role, Permission } = require("../../../models");

const getRolePermissions = async (roleId, options = {}) => {
    const role = await Role.findByPk(roleId, {
        attributes: ["id", "name", "isActive"],
        include: [
            {
                model: Permission,
                as: "permissions",
                attributes: ["id", "name", "description"],
                through: { attributes: [] },
            },
        ],
        ...options,
    });

    if (!role) return null;

    return {
        role,
        permissions: role.permissions.map((permission) => permission.name),
    };
};

const roleHasPermission = async (roleId, permissionName, options = {}) => {
    const role = await Role.findByPk(roleId, {
        attributes: ["id"],
        include: [
            {
                model: Permission,
                as: "permissions",
                attributes: ["id"],
                through: { attributes: [] },
                where: { name: permissionName },
                required: true,
            },
        ],
        ...options,
    });
    return Boolean(role);
};

const isSubset = (requested, allowed) => {
    const allowedSet = new Set(allowed);
    return requested.every((permission) => allowedSet.has(permission));
};

module.exports = {
    getRolePermissions,
    isSubset,
    roleHasPermission,
};
