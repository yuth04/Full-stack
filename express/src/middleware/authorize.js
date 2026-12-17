"use strict";

const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Not authenticated.",
            });
        }
        const userRole = req.user.role?.toLowerCase();

        if (!userRole || !allowedRoles.includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You do not have permission.",
            });
        }

        next();
    };
};

module.exports = authorize;