"use strict";

const { Op } = require("sequelize");
const { User, Role } = require("../../../../../models");

const SAFE_USER_ATTRIBUTES = {
    exclude: ["password"],
};

const USER_ROLE_INCLUDE = {
    model: Role,
    as: "role",
    attributes: ["id", "name"],
};
const roleWhere = {
    name: {
        [Op.ne]: "customer"
    }
}
const findAll = async ({
    page,
    limit,
    search,
    isActive,
    roleId,
    sortBy,
    sortOrder,
}) => {
    const where = {};

    if (search) {
        where[Op.or] = [
            { firstName: { [Op.iLike]: `%${search}%` } },
            { lastName: { [Op.iLike]: `%${search}%` } },
            { email: { [Op.iLike]: `%${search}%` } },
            { phone: { [Op.iLike]: `%${search}%` } },
        ];
    }

    if (isActive !== undefined) {
        where.isActive = isActive;
    }

    if (roleId !== undefined) {
        where.roleId = roleId;
    }

    return User.findAndCountAll({
        where,
        attributes: SAFE_USER_ATTRIBUTES,
        include: [
            {
                ...USER_ROLE_INCLUDE,
                where: roleWhere,
                required: true,
            },
        ],
        order: [
            [sortBy, sortOrder],
            ["id", "DESC"],
        ],
        limit,
        offset: (page - 1) * limit,
        distinct: true,
    });
};

const findById = (id, options = {}) =>
    User.findByPk(id, {
        attributes: SAFE_USER_ATTRIBUTES,
        include: [USER_ROLE_INCLUDE],
        ...options,
    });

const findByIdForUpdate = (id, transaction) =>
    User.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
    });

const findRoleById = (id, options = {}) =>
    Role.findByPk(id, options);

const updateUser = (user, data, options = {}) =>
    user.update(data, options);

const updateRole = (user, roleId, options = {}) =>
    user.update({ roleId }, options);

const deactivateUser = (user, options = {}) =>
    user.update({ isActive: false }, options);

module.exports = {
    findAll,
    findById,
    findByIdForUpdate,
    findRoleById,
    updateUser,
    updateRole,
    deactivateUser,
};