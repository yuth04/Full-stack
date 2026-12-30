"use strict";

const userRepo = require("../repositories/user.repository");

const {
    isSuperAdmin,
} = require("../constants/user.constants");

const {
    ValidationError,
} = require("../validators/user.validation");

const getUsers = async (filters) => {
    const result = await userRepo.findAll(filters);

    return {
        items: result.rows,
        pagination: {
            page: filters.page,
            limit: filters.limit,
            total: result.count,
            totalPages: Math.ceil(result.count / filters.limit),
        },
    };
};

const getUserById = async (id) => {
    const user = await userRepo.findById(id);

    if (!user) {
        throw Object.assign(new Error("User not found."), {
            statusCode: 404,
        });
    }

    return user;
};

const updateUser = async (id, data, actorId) => {
    if (Number(actorId) === Number(id) && data.isActive === false) {
        throw Object.assign(
            new Error("You cannot deactivate your own account."),
            { statusCode: 403 },
        );
    }

    const user = await userRepo.findById(id);

    if (!user) {
        throw Object.assign(new Error("User not found."), {
            statusCode: 404,
        });
    }

    if (isSuperAdmin(user.role?.name)) {
        throw Object.assign(
            new Error("Super Admin account cannot be modified through this operation."),
            { statusCode: 403 },
        );
    }

    await userRepo.updateUser(user, data);

    return userRepo.findById(id);
};

const deleteUser = async (id, actorId) => {
    if (Number(actorId) === Number(id)) {
        throw Object.assign(
            new Error("You cannot deactivate your own account."),
            { statusCode: 403 },
        );
    }

    const user = await userRepo.findById(id);

    if (!user) {
        throw Object.assign(new Error("User not found."), {
            statusCode: 404,
        });
    }

    if (isSuperAdmin(user.role?.name)) {
        throw Object.assign(
            new Error("Super Admin account cannot be deleted."),
            { statusCode: 403 },
        );
    }

    await userRepo.deactivateUser(user);

    return true;
};

module.exports = {
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
};