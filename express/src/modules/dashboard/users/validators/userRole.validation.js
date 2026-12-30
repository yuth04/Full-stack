"use strict";

const { ValidationError } = require("./user.validation");

const validateRoleAssignment = (body) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new ValidationError("Invalid request body.");
    }

    const keys = Object.keys(body);

    if (keys.length !== 1 || keys[0] !== "roleId") {
        throw new ValidationError(
            "Only roleId is allowed.",
        );
    }

    const { roleId } = body;

    if (
        !Number.isSafeInteger(roleId) ||
        roleId < 1
    ) {
        throw new ValidationError(
            "roleId must be a positive integer.",
            "roleId",
        );
    }

    return { roleId };
};

module.exports = {
    validateRoleAssignment,
};