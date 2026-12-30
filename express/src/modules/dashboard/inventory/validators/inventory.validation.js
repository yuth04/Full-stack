"use strict";

const { MAX_DATABASE_ID } = require("../constants/inventory.constants");

const createError = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const requirePositiveId = (value, name = "ID") => {
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number <= 0 || number > MAX_DATABASE_ID) {
        throw createError(400, `Invalid ${name}.`);
    }
    return number;
};

const optionalPositiveId = (value, name = "ID") =>
    value === undefined || value === null || value === ""
        ? null
        : requirePositiveId(value, name);

const toInteger = (value, name = "value") => {
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number < 0) {
        throw createError(400, `${name} must be a non-negative integer.`);
    }
    return number;
};

const normalizeCode = (value) => {
    if (typeof value !== "string" || !value.trim()) {
        throw createError(400, "Warehouse code is required.");
    }
    return value.trim().toUpperCase();
};

const normalizeName = (value) => {
    if (typeof value !== "string" || !value.trim()) {
        throw createError(400, "Warehouse name is required.");
    }
    return value.trim();
};

const parseOptionalString = (value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const str = String(value).trim();
    return str || null;
};

const parseBooleanInput = (value, defaultValue) => {
    if (value === undefined) return defaultValue;
    if (typeof value === "boolean") return value;
    if (value === "true") return true;
    if (value === "false") return false;
    return defaultValue;
};

module.exports = {
    createError,
    requirePositiveId,
    optionalPositiveId,
    toInteger,
    normalizeCode,
    normalizeName,
    parseOptionalString,
    parseBooleanInput,
};