"use strict";

const {
    PROFILE_UPDATE_FIELDS,
} = require("../constants/profile.constants");

const validateProfileUpdate = (body) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return "Invalid request body.";
    }

    const fields = Object.keys(body);

    if (fields.length === 0) {
        return "At least one field is required.";
    }

    const invalidFields = fields.filter(
        (field) => !PROFILE_UPDATE_FIELDS.includes(field)
    );

    if (invalidFields.length > 0) {
        return `Invalid fields: ${invalidFields.join(", ")}.`;
    }

    if (body.firstName !== undefined) {
        if (
            typeof body.firstName !== "string" ||
            !body.firstName.trim() ||
            body.firstName.trim().length > 100
        ) {
            return "First name must be between 1 and 100 characters.";
        }
    }

    if (body.lastName !== undefined) {
        if (
            typeof body.lastName !== "string" ||
            !body.lastName.trim() ||
            body.lastName.trim().length > 100
        ) {
            return "Last name must be between 1 and 100 characters.";
        }
    }


    if (body.phone !== undefined && body.phone !== null) {
        if (
            typeof body.phone !== "string" ||
            !/^\+?[0-9\s()-]{6,32}$/.test(body.phone.trim())
        ) {
            return "Please provide a valid phone number.";
        }
    }

    return null;
};
const validatePasswordChange = (body) => {
    if (!body || typeof body !== "object") {
        return "Invalid request body.";
    }

    const { currentPassword, newPassword, confirmPassword } = body;

    if (!currentPassword || typeof currentPassword !== "string") {
        return "Current password is required.";
    }

    if (!newPassword || typeof newPassword !== "string") {
        return "New password is required.";
    }

    if (newPassword.length < 8) {
        return "New password must be at least 8 characters long.";
    }

    if (newPassword === currentPassword) {
        return "New password must be different from current password.";
    }

    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
        return "New password and confirm password do not match.";
    }

    return null;
};

module.exports = {
    validateProfileUpdate,
    validateProfileUpdate,
    validatePasswordChange,
};