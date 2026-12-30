"use strict";

const userRoleService = require("../services/userRole.service");

const {
    parseId,
    ValidationError,
} = require("../validators/user.validation");

const {
    validateRoleAssignment,
} = require("../validators/userRole.validation");

const assignUserRole = async (req, res) => {
    try {
        const userId = parseId(req.params.id);
        const { roleId } = validateRoleAssignment(req.body);

        const user = await userRoleService.assignUserRole(
            userId,
            roleId,
            req.user.id,
        );

        return res.status(200).json({
            success: true,
            message: "User role assigned successfully.",
            data: user,
        });
    } catch (error) {
        if (error instanceof ValidationError) {
            return res.status(400).json({
                success: false,
                message: error.message,
                errors: error.field
                    ? [{ field: error.field, message: error.message }]
                    : [],
            });
        }

        const statusCode = error.statusCode || 500;

        if (statusCode === 500) {
            console.error("Assign user role error:", error);
        }

        return res.status(statusCode).json({
            success: false,
            message: statusCode === 500
                ? "Failed to assign user role."
                : error.message,
        });
    }
};

module.exports = {
    assignUserRole,
};