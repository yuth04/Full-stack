"use strict";

const {
    MAX_DATABASE_ID,
    CATEGORY_MESSAGES,
} = require("../constants/category.constants");

const createError = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const getPositiveId = (value) => {
    if (
        (typeof value !== "number" && typeof value !== "string") ||
        (typeof value === "string" && !value.trim())
    ) {
        return null;
    }

    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0 && id <= MAX_DATABASE_ID
        ? id
        : null;
};

const normalizeName = (value) => {
    if (typeof value !== "string" || !value.trim()) {
        throw createError(400, CATEGORY_MESSAGES.NAME_REQUIRED);
    }

    const name = value.trim();
    if (name.length > 255) {
        throw createError(400, CATEGORY_MESSAGES.NAME_TOO_LONG);
    }
    return name;
};

const normalizeDescription = (value, defaultValue) => {
    if (value === undefined) return defaultValue;
    if (value === null) return null;
    if (typeof value !== "string") {
        throw createError(400, CATEGORY_MESSAGES.DESCRIPTION_INVALID);
    }

    const description = value.trim();
    if (description.length > 255) {
        throw createError(400, CATEGORY_MESSAGES.DESCRIPTION_TOO_LONG);
    }
    return description || null;
};

const normalizeLogo = (value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    if (typeof value !== "string") {
        throw createError(400, CATEGORY_MESSAGES.LOGO_INVALID);
    }

    const logo = value.trim();
    if (logo.length > 255) {
        throw createError(400, CATEGORY_MESSAGES.LOGO_TOO_LONG);
    }
    return logo || null;
};

const normalizeIsActive = (value, defaultValue) => {
    if (value === undefined) return defaultValue;
    if (typeof value === "boolean") return value;
    if (value === "true") return true;
    if (value === "false") return false;
    throw createError(400, CATEGORY_MESSAGES.IS_ACTIVE_INVALID);
};

const validateSearch = (search) => {
    if (search.length > 100) {
        throw createError(400, CATEGORY_MESSAGES.SEARCH_TOO_LONG);
    }
    return search;
};

module.exports = {
    createError,
    getPositiveId,
    normalizeName,
    normalizeDescription,
    normalizeLogo,
    normalizeIsActive,
    validateSearch,
};