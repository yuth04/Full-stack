"use strict";

const { Permission } = require("../../../../../models");
const { groupPermissionsByModule } = require("../../../../services/permissionRegistery");

const listPermissions = () =>
    Permission.findAll({
        attributes: ["id", "name", "description", "createdAt", "updatedAt"],
        order: [["name", "ASC"]],
    });

const getPermissions = async (_req, res) => {
    try {
        const permissions = await listPermissions();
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
        const permissions = await listPermissions();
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

module.exports = { getPermissions, getGroupedPermissions };