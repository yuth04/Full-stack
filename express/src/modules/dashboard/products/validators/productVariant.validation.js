"use strict";

const { parseId, isValidPrice } = require("./product.validation");

const parseVariantPayload = (raw) => {
    if (raw === undefined || raw === null || raw === "") return undefined;
    if (Array.isArray(raw)) return raw;

    if (typeof raw === "string") {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
        } catch {
            return undefined;
        }
    }
    return undefined;
};

const validateVariantPayload = (payload) => {
    const errors = [];
    if (!payload || typeof payload !== "object") {
        errors.push("Variant payload must be an object.");
        return errors;
    }

    if (typeof payload.variantName !== "string" || !payload.variantName.trim()) {
        errors.push("variantName is required.");
    }
    if (payload.sku !== undefined && typeof payload.sku !== "string") {
        errors.push("sku must be a string.");
    }
    if (payload.sellingPrice !== undefined && !isValidPrice(payload.sellingPrice)) {
        errors.push("sellingPrice must be between 0 and 99,999,999.99.");
    }
    if (payload.costPrice !== undefined && !isValidPrice(payload.costPrice)) {
        errors.push("costPrice must be between 0 and 99,999,999.99.");
    }
    return errors;
};

module.exports = {
    parseVariantPayload,
    validateVariantPayload,
    parseId,
};