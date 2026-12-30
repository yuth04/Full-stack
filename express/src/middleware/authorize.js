"use strict";

const { getRolePermissions, isSubset } = require("../services/permission.service");
const { findUserByIdWithRole } = require("../modules/auth/repositories/auth.repostiory");

const authorize = (...requiredPermissions) => async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({ success: false, message: "Unauthenticated" });
        }

        const user = await findUserByIdWithRole(req.user.id);
        if (!user || !user.isActive || !user.role || !user.role.isActive) {
            return res.status(403).json({ success: false, message: "Access denied" });
        }

        const { permissions } = await getRolePermissions(user.role.id);

        if (!isSubset(requiredPermissions, permissions)) {
            return res.status(403).json({ success: false, message: "Insufficient permissions" });
        }

        next();
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
};

module.exports = authorize;