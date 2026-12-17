"use strict";

const { User, Role, sequelize } = require("../../../models");
const { getRolePermissions } = require("../../services/auth/permissionService");
const { canAssignRoleToUser } = require("../../services/auth/permissionRegistry");
const { invalidateStaffCache } = require("../../services/staff/staffCache");

const assignStaffRole = async (req, res) => {
    const userId = Number(req.params.id);
    const roleId = req.body?.roleId;
    if (!Number.isSafeInteger(userId) || userId <= 0) {
        return res.status(400).json({ success: false, message: "Invalid user ID." });
    }
    if (!Number.isSafeInteger(roleId) || roleId <= 0) {
        return res.status(400).json({ success: false, message: "roleId must be a positive integer." });
    }

    let updatedUser;
    try {
        await sequelize.transaction(async (transaction) => {
            const roleIdsToLock = [...new Set([roleId, req.user.roleId])]
                .sort((left, right) => left - right);
            const lockedRoles = new Map();
            for (const idToLock of roleIdsToLock) {
                const lockedRole = await Role.findByPk(idToLock, {
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                });
                if (lockedRole) lockedRoles.set(idToLock, lockedRole);
            }

            const targetRole = lockedRoles.get(roleId);
            if (!targetRole || !targetRole.isActive) {
                const error = new Error("ROLE_UNAVAILABLE");
                throw error;
            }
            const target = await getRolePermissions(roleId, { transaction });
            const actor = await getRolePermissions(req.user.roleId, { transaction });
            if (!target || !actor || !actor.role.isActive ||
                !canAssignRoleToUser(
                    req.user.id,
                    userId,
                    actor.permissions,
                    target.permissions,
                )) {
                const error = new Error("ROLE_ASSIGNMENT_FORBIDDEN");
                throw error;
            }

            const user = await User.findByPk(userId, {
                attributes: ["id", "firstName", "lastName", "email", "roleId", "isActive"],
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            if (!user) {
                const error = new Error("USER_NOT_FOUND");
                throw error;
            }

            user.roleId = target.role.id;
            await user.save({ transaction });
            updatedUser = {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                isActive: user.isActive,
                role: {
                    id: target.role.id,
                    name: target.role.name,
                },
            };
        });
    } catch (error) {
        if (error.message === "USER_NOT_FOUND") {
            return res.status(404).json({ success: false, message: "User not found." });
        }
        if (error.message === "ROLE_UNAVAILABLE") {
            return res.status(400).json({ success: false, message: "The selected role is unavailable." });
        }
        if (error.message === "ROLE_ASSIGNMENT_FORBIDDEN") {
            return res.status(403).json({
                success: false,
                message: req.user?.id === userId
                    ? "You cannot change your own role."
                    : "You cannot assign a role with permissions you do not have.",
            });
        }
        console.error("Assign staff role error:", error);
        return res.status(500).json({ success: false, message: "Failed to assign role." });
    }

    try {
        await invalidateStaffCache();
    } catch (error) {
        console.error("Staff cache invalidation failed after role assignment:", error.message);
        return res.status(503).json({
            success: false,
            message: "The role was saved, but staff cache invalidation failed. Refresh after cache service recovery.",
            data: { assignmentSaved: true, user: updatedUser },
        });
    }

    return res.status(200).json({
        success: true,
        message: "User role assigned successfully.",
        data: updatedUser,
    });
};

module.exports = { assignStaffRole };
