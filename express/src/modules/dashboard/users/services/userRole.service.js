"use strict";

const sequelize = require("../../../../../config/database");

const userRepo = require("../repositories/user.repository");

const {
    isSuperAdmin,
} = require("../constants/user.constants");

const assignUserRole = async (userId, roleId, actorId) => {
    if (Number(userId) === Number(actorId)) {
        throw Object.assign(
            new Error("You cannot change your own role."),
            { statusCode: 403 },
        );
    }

    return sequelize.transaction(async (transaction) => {
        const user = await userRepo.findByIdForUpdate(
            userId,
            transaction,
        );

        if (!user) {
            throw Object.assign(new Error("User not found."), {
                statusCode: 404,
            });
        }

        const currentRole = await userRepo.findRoleById(
            user.roleId,
            { transaction },
        );

        if (isSuperAdmin(currentRole?.name)) {
            throw Object.assign(
                new Error("Super Admin role cannot be changed."),
                { statusCode: 403 },
            );
        }

        const newRole = await userRepo.findRoleById(
            roleId,
            { transaction },
        );

        if (!newRole) {
            throw Object.assign(new Error("Role not found."), {
                statusCode: 404,
            });
        }

        if (isSuperAdmin(newRole.name)) {
            throw Object.assign(
                new Error("Super Admin role cannot be assigned through this operation."),
                { statusCode: 403 },
            );
        }

        await userRepo.updateRole(
            user,
            roleId,
            { transaction },
        );

        return userRepo.findById(userId);
    });
};

module.exports = {
    assignUserRole,
};