"use strict";

const { getRolePermissions } = require("../services/auth/permissionService");

const authorizePermission = (...permissionNames) => {
    if (
        permissionNames.length === 0 ||
        permissionNames.some(
            (permission) => typeof permission !== "string" || !permission.trim(),
        )
    ) {
        throw new TypeError("authorizePermission requires permission names");
    }

    return async (req, res, next) => {
        if (!req.user?.roleId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }
        if (!req.user.isActive || !req.user.roleIsActive) {
            return res.status(401).json({
                success: false,
                message: "User account or role is unavailable",
            });
        }

        try {
            const result = await getRolePermissions(req.user.roleId);
            if (!result || !result.role.isActive) {
                return res.status(403).json({
                    success: false,
                    message: "User role is unavailable",
                });
            }

            req.permissions = result.permissions;
            const hasPermission = permissionNames.some((permission) =>
                result.permissions.includes(permission),
            );

            if (!hasPermission) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. You do not have permission.",
                });
            }

            return next();
        } catch (error) {
            console.error("Permission lookup failed:", error.message);
            return res.status(503).json({
                success: false,
                message: "Authorization service unavailable",
            });
        }
    };
};

module.exports = authorizePermission;
