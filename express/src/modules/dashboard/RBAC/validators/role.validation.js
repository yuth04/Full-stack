"use strict";

const { ROLE_NAME_PATTERN } = require("../constants/role.constants");

const createError = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const parseRoleId = (raw) => {
    const id = Number(raw);
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError(400, "Invalid role ID.");
    }
    return id;
};

const parseUserId = (raw) => {
    const id = Number(raw);
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw createError(400, "Invalid user ID.");
    }
    return id;
};

const normalizeRoleName = (raw) => {
    const name = typeof raw === "string" ? raw.trim().toLowerCase() : "";
    if (!ROLE_NAME_PATTERN.test(name)) {
        throw createError(
            400,
            "Role name must start with a letter and contain only lowercase letters, numbers, hyphens, or underscores.",
        );
    }
    return name;
};

const normalizeDescription = (value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    if (typeof value !== "string" || value.length > 255) {
        throw createError(400, "Description must be 255 characters or fewer.");
    }
    return value.trim() || null;
};

const normalizeIsActive = (value) => {
    if (typeof value !== "boolean") {
        throw createError(400, "isActive must be a boolean.");
    }
    return value;
};

const parsePermissionIds = (raw) => {
    if (
        !Array.isArray(raw) ||
        raw.some((id) => !Number.isSafeInteger(id) || id <= 0)
    ) {
        throw createError(
            400,
            "permissionIds must be an array of positive integer IDs.",
        );
    }
    return [...new Set(raw)];
};

module.exports = {
    createError,
    parseRoleId,
    parseUserId,
    normalizeRoleName,
    normalizeDescription,
    normalizeIsActive,
    parsePermissionIds,
};