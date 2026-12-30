"use strict";

const repo = require("../repositories/role.repository");
const {
    getRolePermissions,
    roleHasPermission,
} = require("../../../../services/permission.service");
const {
    NON_DELEGABLE_PERMISSIONS,
    ROOT_PERMISSION,
    ROLE_MANAGEMENT_PERMISSION,
    canAssignPermissionSet,
    canAssignRoleToUser,
} = require("../../../../services/permissionRegistery");
const { invalidateStaffCache } = require("../../../../services/staff/staffCache");
const {
    createError,
    parseRoleId,
    parseUserId,
    normalizeRoleName,
    normalizeDescription,
    normalizeIsActive,
    parsePermissionIds,
} = require("../validators/role.validation");
const {
    ROLE_MESSAGES,
    STAFF_ROLE_MESSAGES,
} = require("../constants/role.constants");

/* ---------- helpers ---------- */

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

/* ---------- read ---------- */

const listRoles = async ({ search = "" } = {}) => {
    const roles = await repo.findAll({ search: search.trim() });
    return roles.map(serializeRole);
};

const getRoleById = async (rawId) => {
    const id = parseRoleId(rawId);
    const role = await repo.findByIdWithPermissions(id);
    if (!role) throw createError(404, ROLE_MESSAGES.NOT_FOUND);
    return serializeRole(role);
};

/* ---------- create ---------- */

const createRole = async (body = {}) => {
    const name = normalizeRoleName(body.name);
    const description = normalizeDescription(body.description) ?? null;
    const isActive =
        body.isActive === undefined ? true : normalizeIsActive(body.isActive);

    const role = await repo.create({ name, description, isActive });

    return { ...role.toJSON(), permissions: [], permissionIds: [] };
};

/* ---------- update ---------- */

const updateRole = async (rawId, body = {}) => {
    const id = parseRoleId(rawId);
    const { name: rawName, description, isActive } = body;

    if (rawName === undefined && description === undefined && isActive === undefined) {
        throw createError(400, ROLE_MESSAGES.NO_UPDATE_FIELDS);
    }

    const role = await repo.findByIdWithPermissions(id);
    if (!role) throw createError(404, ROLE_MESSAGES.NOT_FOUND);
    if (isProtectedRole(role)) {
        throw createError(409, ROLE_MESSAGES.PROTECTED_ROLE);
    }

    const changes = {};
    if (rawName !== undefined) changes.name = normalizeRoleName(rawName);
    if (description !== undefined) {
        changes.description = normalizeDescription(description);
    }
    if (isActive !== undefined) {
        changes.isActive = normalizeIsActive(isActive);
    }

    await repo.sequelize.transaction(async (transaction) => {
        const lockedRole = await repo.findByIdForUpdate(id, transaction);
        if (!lockedRole) {
            const err = new Error("ROLE_NOT_FOUND");
            throw err;
        }
        if (await hasProtectedRolePermission(id, transaction)) {
            const err = new Error("SYSTEM_ROLE_PROTECTED");
            throw err;
        }
        if (
            changes.isActive === false &&
            (await repo.countUsersByRoleId(id, { transaction }))
        ) {
            const err = new Error("ROLE_ASSIGNED");
            throw err;
        }
        await lockedRole.update(changes, { transaction });
    });

    const updatedRole = await repo.findByIdWithPermissions(id);

    try {
        await invalidateStaffCache();
    } catch (error) {
        console.error(
            "Staff cache invalidation failed after role update:",
            error.message,
        );
        throw createError(
            503,
            ROLE_MESSAGES.STAFF_CACHE_FAIL("update"),
        );
    }

    return serializeRole(updatedRole);
};

/* ---------- update permissions ---------- */

const updateRolePermissions = async ({ id: rawId, permissionIds: rawIds, actor }) => {
    const id = parseRoleId(rawId);
    const permissionIds = parsePermissionIds(rawIds);

    await repo.sequelize.transaction(async (transaction) => {
        const idsToLock = [...new Set([id, actor.roleId])].sort((a, b) => a - b);
        for (const roleId of idsToLock) {
            const lockedRole = await repo.findByIdForUpdate(roleId, transaction);
            if (!lockedRole) {
                const err = new Error(
                    roleId === id ? "ROLE_NOT_FOUND" : "ACTOR_ROLE_UNAVAILABLE",
                );
                throw err;
            }
        }

        const role = await repo.findByIdWithPermissions(id, { transaction });
        if (!role) {
            const err = new Error("ROLE_NOT_FOUND");
            throw err;
        }
        if (isProtectedRole(role)) {
            const err = new Error("SYSTEM_ROLE_PROTECTED");
            throw err;
        }

        const permissions = await repo.findPermissionsByIds(permissionIds, {
            transaction,
        });
        if (permissions.length !== permissionIds.length) {
            const err = new Error("PERMISSION_NOT_FOUND");
            throw err;
        }

        const actorInfo = await getRolePermissions(actor.roleId, { transaction });
        if (
            !actorInfo ||
            !actorInfo.role.isActive ||
            !actorInfo.permissions.includes("role.assign_permissions")
        ) {
            const err = new Error("PERMISSION_ASSIGNMENT_FORBIDDEN");
            throw err;
        }

        const existingPermissionNames = new Set(
            role.permissions.map((p) => p.name),
        );
        const requestedPermissionNames = permissions.map((p) => p.name);

        if (
            requestedPermissionNames.some(
                (name) =>
                    NON_DELEGABLE_PERMISSIONS.has(name) &&
                    !existingPermissionNames.has(name),
            )
        ) {
            const err = new Error("SYSTEM_PERMISSION_NON_DELEGABLE");
            throw err;
        }

        if (
            !canAssignPermissionSet(
                actorInfo.permissions,
                existingPermissionNames,
                requestedPermissionNames,
            )
        ) {
            const err = new Error("PERMISSION_GRANT_FORBIDDEN");
            throw err;
        }

        await repo.replaceRolePermissions(id, permissionIds, transaction);
    });

    const updatedRole = await repo.findByIdWithPermissions(id);
    return serializeRole(updatedRole);
};

/* ---------- delete ---------- */

const deleteRole = async (rawId) => {
    const id = parseRoleId(rawId);

    await repo.sequelize.transaction(async (transaction) => {
        const role = await repo.findByIdForUpdate(id, transaction);
        if (!role) {
            const err = new Error("ROLE_NOT_FOUND");
            throw err;
        }
        if (await hasProtectedRolePermission(id, transaction)) {
            const err = new Error("SYSTEM_ROLE_PROTECTED");
            throw err;
        }
        if (await repo.countUsersByRoleId(id, { transaction })) {
            const err = new Error("ROLE_ASSIGNED");
            throw err;
        }
        await role.destroy({ transaction });
    });
};

/* ---------- assign staff role ---------- */

const assignStaffRole = async ({ userId: rawUserId, roleId: rawRoleId, actor }) => {
    const userId = parseUserId(rawUserId);
    const roleId = parseRoleId(rawRoleId);

    let updatedUser;

    await repo.sequelize.transaction(async (transaction) => {
        const roleIdsToLock = [...new Set([roleId, actor.roleId])].sort(
            (left, right) => left - right,
        );
        const lockedRoles = new Map();
        for (const idToLock of roleIdsToLock) {
            const lockedRole = await repo.findByIdForUpdate(idToLock, transaction);
            if (lockedRole) lockedRoles.set(idToLock, lockedRole);
        }

        const targetRole = lockedRoles.get(roleId);
        if (!targetRole || !targetRole.isActive) {
            const err = new Error("ROLE_UNAVAILABLE");
            throw err;
        }

        const target = await getRolePermissions(roleId, { transaction });
        const actorInfo = await getRolePermissions(actor.roleId, { transaction });

        if (
            !target ||
            !actorInfo ||
            !actorInfo.role.isActive ||
            !canAssignRoleToUser(
                actor.id,
                userId,
                actorInfo.permissions,
                target.permissions,
            )
        ) {
            const err = new Error("ROLE_ASSIGNMENT_FORBIDDEN");
            throw err;
        }

        const user = await repo.findUserForUpdate(userId, transaction);
        if (!user) {
            const err = new Error("USER_NOT_FOUND");
            throw err;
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

    try {
        await invalidateStaffCache();
    } catch (error) {
        console.error(
            "Staff cache invalidation failed after role assignment:",
            error.message,
        );
        throw createError(
            503,
            STAFF_ROLE_MESSAGES.STAFF_CACHE_FAIL,
        );
    }

    return updatedUser;
};

module.exports = {
    serializeRole,
    isProtectedRole,
    hasProtectedRolePermission,
    listRoles,
    getRoleById,
    createRole,
    updateRole,
    updateRolePermissions,
    deleteRole,
    assignStaffRole,
};