"use strict";

const service = require("../services/role.service");
const {
    getPermissions: getPermissionsService,
    getGroupedPermissions: getGroupedPermissionsService,
} = require("../services/role.service"); 
const { ROLE_MESSAGES, STAFF_ROLE_MESSAGES } = require("../constants/role.constants");
const permissionRepo = require("../repositories/permission.repository");
const { groupPermissionsByModule } = require("../../../../services/permissionRegistery");

const respondWithError = (res, error, fallbackMessage) => {
    if (error.statusCode) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }
    if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({
            success: false,
            message: ROLE_MESSAGES.NAME_EXISTS,
        });
    }
    if (error.name === "SequelizeForeignKeyConstraintError") {
        return res.status(409).json({
            success: false,
            message: ROLE_MESSAGES.ROLE_ASSIGNED_DELETE,
        });
    }
    console.error(fallbackMessage, error);
    return res.status(500).json({ success: false, message: fallbackMessage });
};

/* ---------- role status error mapper ---------- */

const mapRoleServiceError = (res, error) => {
    const map = {
        ROLE_NOT_FOUND: [404, ROLE_MESSAGES.NOT_FOUND],
        SYSTEM_ROLE_PROTECTED: [409, ROLE_MESSAGES.PROTECTED_ROLE],
        ROLE_ASSIGNED: [409, ROLE_MESSAGES.ROLE_ASSIGNED_DEACTIVATE],
        SYSTEM_PERMISSION_NON_DELEGABLE: [403, ROLE_MESSAGES.SYSTEM_PERMISSION_NON_DELEGABLE],
        PERMISSION_NOT_FOUND: [400, ROLE_MESSAGES.PERMISSION_NOT_FOUND],
        ACTOR_ROLE_UNAVAILABLE: [403, ROLE_MESSAGES.PERMISSION_GRANT_FORBIDDEN],
        PERMISSION_ASSIGNMENT_FORBIDDEN: [403, ROLE_MESSAGES.PERMISSION_GRANT_FORBIDDEN],
        PERMISSION_GRANT_FORBIDDEN: [403, ROLE_MESSAGES.PERMISSION_GRANT_FORBIDDEN],
        USER_NOT_FOUND: [404, STAFF_ROLE_MESSAGES.USER_NOT_FOUND],
        ROLE_UNAVAILABLE: [400, STAFF_ROLE_MESSAGES.ROLE_UNAVAILABLE],
        ROLE_ASSIGNMENT_FORBIDDEN: [403, STAFF_ROLE_MESSAGES.ROLE_ASSIGNMENT_FORBIDDEN],
    };

    if (map[error.message]) {
        const [status, message] = map[error.message];
        return res.status(status).json({ success: false, message });
    }
    return null;
};

/* ---------- Roles ---------- */

const getRoles = async (req, res) => {
    try {
        const data = await service.listRoles({ search: String(req.query.search || "") });
        return res.status(200).json({
            success: true,
            message: ROLE_MESSAGES.LIST_SUCCESS,
            data,
        });
    } catch (error) {
        return respondWithError(res, error, ROLE_MESSAGES.FAILED_LIST);
    }
};

const getRoleById = async (req, res) => {
    try {
        const data = await service.getRoleById(req.params.id);
        return res.status(200).json({
            success: true,
            message: ROLE_MESSAGES.GET_SUCCESS,
            data,
        });
    } catch (error) {
        return mapRoleServiceError(res, error) ||
            respondWithError(res, error, ROLE_MESSAGES.FAILED_GET);
    }
};

const createRole = async (req, res) => {
    try {
        const data = await service.createRole(req.body ?? {});
        return res.status(201).json({
            success: true,
            message: ROLE_MESSAGES.CREATE_SUCCESS,
            data,
        });
    } catch (error) {
        return respondWithError(res, error, ROLE_MESSAGES.FAILED_CREATE);
    }
};

const updateRole = async (req, res) => {
    try {
        const data = await service.updateRole(req.params.id, req.body ?? {});
        return res.status(200).json({
            success: true,
            message: ROLE_MESSAGES.UPDATE_SUCCESS,
            data,
        });
    } catch (error) {
        return mapRoleServiceError(res, error) ||
            respondWithError(res, error, ROLE_MESSAGES.FAILED_UPDATE);
    }
};

const updateRolePermissions = async (req, res) => {
    try {
        const data = await service.updateRolePermissions({
            id: req.params.id,
            permissionIds: req.body?.permissionIds,
            actor: req.user,
        });
        return res.status(200).json({
            success: true,
            message: ROLE_MESSAGES.PERMISSIONS_UPDATE_SUCCESS,
            data,
        });
    } catch (error) {
        return mapRoleServiceError(res, error) ||
            respondWithError(res, error, ROLE_MESSAGES.FAILED_UPDATE_PERMISSIONS);
    }
};

const deleteRole = async (req, res) => {
    try {
        await service.deleteRole(req.params.id);
        return res.status(200).json({
            success: true,
            message: ROLE_MESSAGES.DELETE_SUCCESS,
        });
    } catch (error) {
        return mapRoleServiceError(res, error) ||
            respondWithError(res, error, ROLE_MESSAGES.FAILED_DELETE);
    }
};

/* ---------- Permissions ---------- */

const getPermissions = async (_req, res) => {
    try {
        const permissions = await permissionRepo.findAllOrdered();
        return res.status(200).json({
            success: true,
            message: "Permissions retrieved successfully.",
            data: permissions,
        });
    } catch (error) {
        console.error("Get permissions error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve permissions.",
        });
    }
};

const getGroupedPermissions = async (_req, res) => {
    try {
        const permissions = await permissionRepo.findAllOrdered();
        return res.status(200).json({
            success: true,
            message: "Grouped permissions retrieved successfully.",
            data: groupPermissionsByModule(permissions),
        });
    } catch (error) {
        console.error("Get grouped permissions error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve grouped permissions.",
        });
    }
};

/* ---------- Staff role assignment ---------- */

const assignStaffRole = async (req, res) => {
    try {
        const user = await service.assignStaffRole({
            userId: req.params.id,
            roleId: req.body?.roleId,
            actor: req.user,
        });
        return res.status(200).json({
            success: true,
            message: STAFF_ROLE_MESSAGES.ASSIGN_SUCCESS,
            data: user,
        });
    } catch (error) {
        return mapRoleServiceError(res, error) ||
            respondWithError(res, error, STAFF_ROLE_MESSAGES.FAILED_ASSIGN);
    }
};

module.exports = {
    getRoles,
    getRoleById,
    createRole,
    updateRole,
    updateRolePermissions,
    deleteRole,
    getPermissions,
    getGroupedPermissions,
    assignStaffRole,
};