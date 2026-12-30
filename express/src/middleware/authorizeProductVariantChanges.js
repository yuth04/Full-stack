"use strict";

const { parseVariantPayload } = require("../modules/dashboard/products/services/productVariant.service");

const authorizeProductVariantChanges = (mode) => async (req, res, next) => {
    if (req.body?.variants === undefined) return next();

    let variants;
    try {
        variants = parseVariantPayload(req.body.variants) || [];
    } catch (error) {
        return res.status(error.statusCode || 400).json({
            success: false,
            message: error.message,
        });
    }

    const requiredPermissions = new Set();
    if (mode === "create") {
        if (variants.length) requiredPermissions.add("product_variant.create");
    } else {
        // Product synchronization can update submitted variants and remove any
        // omitted ones, including rows created concurrently after this check.
        requiredPermissions.add("product_variant.delete");
        if (variants.some((variant) => variant.id !== undefined)) {
            requiredPermissions.add("product_variant.update");
        }
        if (variants.some((variant) => variant.id === undefined)) {
            requiredPermissions.add("product_variant.create");
        }
    }

    const missingPermissions = [...requiredPermissions].filter(
        (permission) => !(req.permissions || []).includes(permission),
    );
    if (missingPermissions.length) {
        return res.status(403).json({
            success: false,
            message: "You do not have permission to change product variants.",
        });
    }

    return next();
};

module.exports = authorizeProductVariantChanges;
