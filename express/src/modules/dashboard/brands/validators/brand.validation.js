"use strict";

const { BRAND_MESSAGES } = require("../constants/brand.constants");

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
    return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const normalizeName = (value) => {
    if (typeof value !== "string" || !value.trim()) {
        throw createError(400, BRAND_MESSAGES.NAME_REQUIRED);
    }

    const name = value.trim();
    if (name.length > 255) {
        throw createError(400, BRAND_MESSAGES.NAME_TOO_LONG);
    }
    return name;
};

const normalizeLogo = (value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    if (typeof value !== "string") {
        throw createError(400, BRAND_MESSAGES.LOGO_INVALID);
    }

    const logo = value.trim();
    if (logo.length > 255) {
        throw createError(400, BRAND_MESSAGES.LOGO_TOO_LONG);
    }
    return logo || null;
};

const normalizeIsActive = (value, defaultValue) => {
    if (value === undefined) return defaultValue;
    if (typeof value === "boolean") return value;
    if (value === "true") return true;
    if (value === "false") return false;
    throw createError(400, BRAND_MESSAGES.IS_ACTIVE_INVALID);
};

const createSlug = (name) =>
    name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "brand";

const validateSearch = (search) => {
    if (search.length > 100) {
        throw createError(400, BRAND_MESSAGES.SEARCH_TOO_LONG);
    }
    return search;
};

module.exports = {
    createError,
    getPositiveId,
    normalizeName,
    normalizeLogo,
    normalizeIsActive,
    createSlug,
    validateSearch,
};