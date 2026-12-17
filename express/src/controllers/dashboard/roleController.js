"use strict";

const { Op } = require("sequelize");
const { Role, Permission, User, RolePermission, sequelize } = require("../../../models");
const {
    getRolePermissions,
    roleHasPermission,
} = require("../../services/auth/permissionService");
const {
    NON_DELEGABLE_PERMISSIONS,
    ROOT_PERMISSION,
    ROLE_MANAGEMENT_PERMISSION,
    canAssignPermissionSet,
} = require("../../services/auth/permissionRegistry");
const { invalidateStaffCache } = require("../../services/staff/staffCache");

const ROLE_NAME_PATTERN = /^[a-z][a-z0-9_-]{0,49}$/;

const roleIdFromRequest = (req) => {
    const id = Number(req.params.id);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const serializeRole = (role) => {
    const value = role.toJSON();
    value.permissions = (value.permissions || []).map((permission) => ({
        id: permission.id,
        name: permission.name,
        description: permission.description,
    }));
    value.permissionIds = value.permissions.map((permission) => permission.id);
    return value;
};

const isProtectedRole = (role) =>
    (role.permissions || []).some((permission) =>
        NON_DELEGABLE_PERMISSIONS.has(permission.name),
    );

const hasProtectedRolePermission = async (roleId, transaction) =>
    (await roleHasPermission(roleId, ROLE_MANAGEMENT_PERMISSION, { transaction })) ||
    (await roleHasPermission(roleId, ROOT_PERMISSION, { transaction }));

const includePermissions = {
    model: Permission,
    as: "permissions",
    attributes: ["id", "name", "description"],
    through: { attributes: [] },
};

const getRoles = async (req, res) => {
    try {
        const search = String(req.query.search || "").trim();
        const where = search
            ? { name: { [Op.iLike]: `%${search}%` } }
            : undefined;
        const roles = await Role.findAll({
            where,
            include: [includePermissions],
            order: [["name", "ASC"]],
        });

        return res.status(200).json({
            success: true,
            message: "Roles retrieved successfully.",
            data: roles.map(serializeRole),
        });
    } catch (error) {
        console.error("Get roles error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve roles.",
        });
    }
};

const getRoleById = async (req, res) => {
    const id = roleIdFromRequest(req);
    if (!id) {
        return res.status(400).json({ success: false, message: "Invalid role ID." });
    }

    try {
        const role = await Role.findByPk(id, { include: [includePermissions] });
        if (!role) {
            return res.status(404).json({ success: false, message: "Role not found." });
        }

        return res.status(200).json({
            success: true,
            message: "Role retrieved successfully.",
            data: serializeRole(role),
        });
    } catch (error) {
        console.error("Get role error:", error);
        return res.status(500).json({ success: false, message: "Failed to retrieve role." });
    }
};

const createRole = async (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === "string" ? body.name.trim().toLowerCase() : "";
    const description = body.description;
    const isActive = body.isActive === undefined ? true : body.isActive;

    if (!ROLE_NAME_PATTERN.test(name)) {
        return res.status(400).json({
            success: false,
            message: "Role name must start with a letter and contain only lowercase letters, numbers, hyphens, or underscores.",
        });
    }
    if (description !== undefined && description !== null &&
        (typeof description !== "string" || description.length > 255)) {
        return res.status(400).json({ success: false, message: "Description must be 255 characters or fewer." });
    }
    if (typeof isActive !== "boolean") {
        return res.status(400).json({ success: false, message: "isActive must be a boolean." });
    }

    try {
        const role = await Role.create({
            name,
            description: description?.trim() || null,
            isActive,
        });

        return res.status(201).json({
            success: true,
            message: "Role created successfully.",
            data: { ...role.toJSON(), permissions: [], permissionIds: [] },
        });
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ success: false, message: "A role with this name already exists." });
        }
        console.error("Create role error:", error);
        return res.status(500).json({ success: false, message: "Failed to create role." });
    }
};

const updateRole = async (req, res) => {
    const id = roleIdFromRequest(req);
    if (!id) {
        return res.status(400).json({ success: false, message: "Invalid role ID." });
    }

    const { name: rawName, description, isActive } = req.body || {};
    if (rawName === undefined && description === undefined && isActive === undefined) {
        return res.status(400).json({ success: false, message: "At least one role field is required." });
    }

    try {
        const role = await Role.findByPk(id, { include: [includePermissions] });
        if (!role) {
            return res.status(404).json({ success: false, message: "Role not found." });
        }
        if (isProtectedRole(role)) {
            return res.status(409).json({ success: false, message: "The protected system role cannot be changed." });
        }

        const changes = {};
        if (rawName !== undefined) {
            const name = typeof rawName === "string" ? rawName.trim().toLowerCase() : "";
            if (!ROLE_NAME_PATTERN.test(name)) {
                return res.status(400).json({ success: false, message: "Invalid role name." });
            }
            changes.name = name;
        }
        if (description !== undefined) {
            if (description !== null && (typeof description !== "string" || description.length > 255)) {
                return res.status(400).json({ success: false, message: "Description must be 255 characters or fewer." });
            }
            changes.description = description?.trim() || null;
        }
        if (isActive !== undefined) {
            if (typeof isActive !== "boolean") {
                return res.status(400).json({ success: false, message: "isActive must be a boolean." });
            }
            changes.isActive = isActive;
        }

        await sequelize.transaction(async (transaction) => {
            const lockedRole = await Role.findByPk(id, {
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            if (!lockedRole) throw new Error("ROLE_NOT_FOUND");
            if (await hasProtectedRolePermission(id, transaction)) {
                throw new Error("SYSTEM_ROLE_PROTECTED");
            }
            if (changes.isActive === false &&
                await User.count({ where: { roleId: id }, transaction })) {
                throw new Error("ROLE_ASSIGNED");
            }
            await lockedRole.update(changes, { transaction });
        });
        const updatedRole = await Role.findByPk(id, { include: [includePermissions] });

        try {
            await invalidateStaffCache();
        } catch (error) {
            console.error("Staff cache invalidation failed after role update:", error.message);
            return res.status(503).json({
                success: false,
                message: "The role was saved, but staff cache invalidation failed. Refresh after cache service recovery.",
                data: { updateSaved: true, role: serializeRole(updatedRole) },
            });
        }

        return res.status(200).json({
            success: true,
            message: "Role updated successfully.",
            data: serializeRole(updatedRole),
        });
    } catch (error) {
        if (error.message === "ROLE_NOT_FOUND") {
            return res.status(404).json({ success: false, message: "Role not found." });
        }
        if (error.message === "SYSTEM_ROLE_PROTECTED") {
            return res.status(409).json({ success: false, message: "The protected system role cannot be changed." });
        }
        if (error.message === "ROLE_ASSIGNED") {
            return res.status(409).json({
                success: false,
                message: "A role assigned to users cannot be deactivated.",
            });
        }
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ success: false, message: "A role with this name already exists." });
        }
        console.error("Update role error:", error);
        return res.status(500).json({ success: false, message: "Failed to update role." });
    }
};

const updateRolePermissions = async (req, res) => {
    const id = roleIdFromRequest(req);
    const permissionIds = req.body?.permissionIds;
    if (!id) {
        return res.status(400).json({ success: false, message: "Invalid role ID." });
    }
    if (!Array.isArray(permissionIds) ||
        permissionIds.some((permissionId) => !Number.isSafeInteger(permissionId) || permissionId <= 0)) {
        return res.status(400).json({ success: false, message: "permissionIds must be an array of positive integer IDs." });
    }

    const uniquePermissionIds = [...new Set(permissionIds)];

    try {
        await sequelize.transaction(async (transaction) => {
            const idsToLock = [...new Set([id, req.user.roleId])].sort((a, b) => a - b);
            for (const roleId of idsToLock) {
                const lockedRole = await Role.findByPk(roleId, {
                    transaction,
                    lock: transaction.LOCK.UPDATE,
                });
                if (!lockedRole) {
                    const error = new Error(roleId === id ? "ROLE_NOT_FOUND" : "ACTOR_ROLE_UNAVAILABLE");
                    throw error;
                }
            }

            const role = await Role.findByPk(id, {
                include: [includePermissions],
                transaction,
            });
            if (!role) throw new Error("ROLE_NOT_FOUND");
            if (isProtectedRole(role)) throw new Error("SYSTEM_ROLE_PROTECTED");

            const permissions = await Permission.findAll({
                where: { id: uniquePermissionIds },
                attributes: ["id", "name"],
                transaction,
            });
            if (permissions.length !== uniquePermissionIds.length) {
                throw new Error("PERMISSION_NOT_FOUND");
            }

            const actor = await getRolePermissions(req.user.roleId, { transaction });
            if (!actor || !actor.role.isActive ||
                !actor.permissions.includes("role.assign_permissions")) {
                throw new Error("PERMISSION_ASSIGNMENT_FORBIDDEN");
            }
            const existingPermissionNames = new Set(
                role.permissions.map((permission) => permission.name),
            );
            const requestedPermissionNames = permissions.map((permission) => permission.name);
            if (requestedPermissionNames.some((name) =>
                NON_DELEGABLE_PERMISSIONS.has(name) &&
                !existingPermissionNames.has(name))) {
                throw new Error("SYSTEM_PERMISSION_NON_DELEGABLE");
            }
            if (!canAssignPermissionSet(
                actor.permissions,
                existingPermissionNames,
                requestedPermissionNames,
            )) {
                throw new Error("PERMISSION_GRANT_FORBIDDEN");
            }

            await RolePermission.destroy({ where: { roleId: id }, transaction });
            if (uniquePermissionIds.length) {
                await RolePermission.bulkCreate(
                    uniquePermissionIds.map((permissionId) => ({ roleId: id, permissionId })),
                    { transaction },
                );
            }
        });

        const updatedRole = await Role.findByPk(id, { include: [includePermissions] });
        return res.status(200).json({
            success: true,
            message: "Role permissions updated successfully.",
            data: serializeRole(updatedRole),
        });
    } catch (error) {
        if (error.message === "ROLE_NOT_FOUND") {
            return res.status(404).json({ success: false, message: "Role not found." });
        }
        if (error.message === "SYSTEM_ROLE_PROTECTED") {
            return res.status(409).json({ success: false, message: "The protected system role permissions cannot be changed." });
        }
        if (error.message === "SYSTEM_PERMISSION_NON_DELEGABLE") {
            return res.status(403).json({
                success: false,
                message: "The system permission cannot be assigned to another role.",
            });
        }
        if (error.message === "PERMISSION_NOT_FOUND") {
            return res.status(400).json({ success: false, message: "One or more permissions do not exist." });
        }
        if (error.message === "ACTOR_ROLE_UNAVAILABLE" ||
            error.message === "PERMISSION_ASSIGNMENT_FORBIDDEN" ||
            error.message === "PERMISSION_GRANT_FORBIDDEN") {
            return res.status(403).json({
                success: false,
                message: "You cannot grant permissions that you do not have.",
            });
        }
        console.error("Update role permissions error:", error);
        return res.status(500).json({ success: false, message: "Failed to update role permissions." });
    }
};

const deleteRole = async (req, res) => {
    const id = roleIdFromRequest(req);
    if (!id) {
        return res.status(400).json({ success: false, message: "Invalid role ID." });
    }

    try {
        await sequelize.transaction(async (transaction) => {
            const role = await Role.findByPk(id, {
                transaction,
                lock: transaction.LOCK.UPDATE,
            });
            if (!role) throw new Error("ROLE_NOT_FOUND");
            if (await hasProtectedRolePermission(id, transaction)) {
                throw new Error("SYSTEM_ROLE_PROTECTED");
            }
            if (await User.count({ where: { roleId: id }, transaction })) {
                throw new Error("ROLE_ASSIGNED");
            }
            await role.destroy({ transaction });
        });
        return res.status(200).json({
            success: true,
            message: "Role deleted successfully.",
        });
    } catch (error) {
        if (error.message === "ROLE_NOT_FOUND") {
            return res.status(404).json({ success: false, message: "Role not found." });
        }
        if (error.message === "SYSTEM_ROLE_PROTECTED") {
            return res.status(409).json({ success: false, message: "The protected system role cannot be deleted." });
        }
        if (error.message === "ROLE_ASSIGNED" ||
            error.name === "SequelizeForeignKeyConstraintError") {
            return res.status(409).json({
                success: false,
                message: "This role is assigned to users and cannot be deleted.",
            });
        }
        console.error("Delete role error:", error);
        return res.status(500).json({ success: false, message: "Failed to delete role." });
    }
};

module.exports = {
    getRoles,
    getRoleById,
    createRole,
    updateRole,
    updateRolePermissions,
    deleteRole,
};
