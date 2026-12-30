"use strict";

const {
    MAX_DATABASE_ID,
    LAPTOP_SPEC_MESSAGES,
    LAPTOP_SPEC_FIELDS,
} = require("../constants/laptopSpecification.constants");

const createError = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const parsePositiveId = (value) => {
    if (value === undefined || value === null || value === "" || value === "null") {
        return null;
    }
    const num = Number(value);
    return Number.isSafeInteger(num) && num > 0 && num <= MAX_DATABASE_ID ? num : null;
};

const parseSpecificationId = (value) => {
    const id = parsePositiveId(value);
    if (id === null) {
        throw createError(400, LAPTOP_SPEC_MESSAGES.INVALID_ID);
    }
    return id;
};

const parseOptionalProductId = (value, { required = false } = {}) => {
    if (value === undefined) {
        if (required) throw createError(400, LAPTOP_SPEC_MESSAGES.INVALID_PRODUCT_ID);
        return undefined;
    }
    if (value === null || value === "") return null;

    const id = parsePositiveId(value);
    if (id === null) {
        throw createError(400, LAPTOP_SPEC_MESSAGES.INVALID_PRODUCT_ID);
    }
    return id;
};

const extractSpecificationFields = (body = {}) => {
    const result = {};
    for (const field of LAPTOP_SPEC_FIELDS) {
        if (body[field] !== undefined) {
            result[field] = body[field];
        }
    }
    return result;
};

const normalizeTextField = (value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    if (typeof value === "string") return value.trim() || null;
    if (typeof value === "number") return String(value);
    throw createError(400, "Specification field must be a string.");
};

const normalizeSpecificationFields = (body = {}) => {
    const raw = extractSpecificationFields(body);
    const normalized = {};
    for (const [key, value] of Object.entries(raw)) {
        normalized[key] = normalizeTextField(value);
    }
    return normalized;
};

module.exports = {
    createError,
    parsePositiveId,
    parseSpecificationId,
    parseOptionalProductId,
    extractSpecificationFields,
    normalizeTextField,
    normalizeSpecificationFields,
};