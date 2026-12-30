"use strict";

const authorizePermission = (...required) => {
    if (!required.length || required.some((p) => typeof p !== "string" || !p.trim())) {
        throw new TypeError("authorizePermission requires permission names");
    }

    return (req, res, next) => {
        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const perms = req.permissions ?? [];
        const hasPermission = required.some((p) => perms.includes(p));

        if (!hasPermission) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You do not have permission.",
            });
        }

        return next();
    };
};

module.exports = authorizePermission;