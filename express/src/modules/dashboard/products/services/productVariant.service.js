"use strict";

const variantRepo = require("../repositories/productVariant.repository");
const { clearProductVariantCache } = require("./productVariantCache");
const {
    parseVariantPayload,
    validateVariantPayload,
} = require("../validators/productVariant.validation");
const { parseId, parseBoolean } = require("../validators/product.validation");

const normalizeVariant = (raw) => {
    if (!raw || typeof raw !== "object") return null;
    const variantName = typeof raw.variantName === "string" ? raw.variantName.trim() : "";
    if (!variantName) {
        const err = new Error("variantName is required.");
        err.statusCode = 400;
        throw err;
    }

    return {
        id: parseId(raw.id),
        variantName,
        sku: raw.sku !== undefined && raw.sku !== null && raw.sku !== ""
            ? String(raw.sku).trim()
            : null,
        costPrice: raw.costPrice !== undefined && raw.costPrice !== ""
            ? Number(raw.costPrice)
            : null,
        sellingPrice: raw.sellingPrice !== undefined && raw.sellingPrice !== ""
            ? Number(raw.sellingPrice)
            : null,
        isActive: raw.isActive !== undefined ? parseBoolean(raw.isActive) : true,
    };
};

const synchronizeProductVariants = async (productId, variants, transaction) => {
    const normalized = (variants || [])
        .map(normalizeVariant)
        .filter(Boolean);

    const existing = await variantRepo.findByProductId(productId, { transaction });
    const existingById = new Map(existing.map((v) => [v.id, v]));

    const seenIds = new Set();
    const saved = [];

    for (const item of normalized) {
        const errors = validateVariantPayload(item);
        if (errors.length) {
            const err = new Error(errors[0]);
            err.statusCode = 400;
            throw err;
        }

        if (item.id && existingById.has(item.id)) {
            seenIds.add(item.id);
            const current = existingById.get(item.id);
            await variantRepo.updateVariant(
                current,
                {
                    variantName: item.variantName,
                    sku: item.sku,
                    costPrice: item.costPrice,
                    sellingPrice: item.sellingPrice,
                    isActive: item.isActive,
                },
                { transaction },
            );
            saved.push(current);
        } else {
            const created = await variantRepo.createVariant(
                {
                    productId,
                    variantName: item.variantName,
                    sku: item.sku,
                    costPrice: item.costPrice,
                    sellingPrice: item.sellingPrice,
                    isActive: item.isActive,
                },
                { transaction },
            );
            saved.push(created);
        }
    }

    // Remove variants that were not included in the payload
    for (const [id, variant] of existingById.entries()) {
        if (!seenIds.has(id)) {
            await variantRepo.deleteVariant(variant, { transaction });
        }
    }

    return saved;
};

module.exports = {
    parseVariantPayload,
    synchronizeProductVariants,
    clearProductVariantCache,
};