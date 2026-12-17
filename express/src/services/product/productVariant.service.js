"use strict";

const { Op } = require("sequelize");
const {
  ProductVariant,
  ProductSerialNumber,
  InventoryBatch,
} = require("../../../models");

const createVariantError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getInputValue = (input, camelCase, snakeCase) => {
  if (input[camelCase] !== undefined) return input[camelCase];
  return input[snakeCase];
};

const normalizeVariantData = (input, { requireName = true } = {}) => {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw createVariantError(400, "Each variant must be an object.");
  }

  const data = {};
  const variantName = getInputValue(input, "variantName", "variant_name");
  if (variantName !== undefined) {
    if (
      typeof variantName !== "string" ||
      !variantName.trim() ||
      variantName.trim().length > 150
    ) {
      throw createVariantError(
        400,
        "Variant name is required and must be 150 characters or fewer.",
      );
    }
    data.variantName = variantName.trim();
  } else if (requireName) {
    throw createVariantError(400, "Variant name is required.");
  }

  const sku = input.sku;
  if (sku !== undefined) {
    if (sku !== null && typeof sku !== "string") {
      throw createVariantError(400, "SKU must be a string.");
    }
    const cleanSku = typeof sku === "string" ? sku.trim() : "";
    if (cleanSku.length > 100) {
      throw createVariantError(400, "SKU must be 100 characters or fewer.");
    }
    data.sku = cleanSku || null;
  }

  const costPrice = getInputValue(input, "costPrice", "cost_price");
  if (costPrice !== undefined) {
    const numericCost = Number(costPrice);
    if (
      costPrice === null ||
      (typeof costPrice !== "number" && typeof costPrice !== "string") ||
      (typeof costPrice === "string" && !costPrice.trim()) ||
      !Number.isFinite(numericCost) ||
      numericCost < 0
    ) {
      throw createVariantError(
        400,
        "Cost price must be a non-negative number.",
      );
    }
    data.costPrice = numericCost;
  }

  const sellingPrice = getInputValue(input, "sellingPrice", "selling_price");
  if (sellingPrice !== undefined) {
    const numericSelling = Number(sellingPrice);
    if (
      sellingPrice === null ||
      (typeof sellingPrice !== "number" &&
        typeof sellingPrice !== "string") ||
      (typeof sellingPrice === "string" && !sellingPrice.trim()) ||
      !Number.isFinite(numericSelling) ||
      numericSelling < 0
    ) {
      throw createVariantError(
        400,
        "Selling price must be a non-negative number.",
      );
    }
    data.sellingPrice = numericSelling;
  } else if (requireName) {
    throw createVariantError(400, "Selling price is required.");
  }

  const isActive = getInputValue(input, "isActive", "is_active");
  if (isActive !== undefined) {
    if (typeof isActive !== "boolean") {
      throw createVariantError(400, "isActive must be a boolean.");
    }
    data.isActive = isActive;
  }

  return data;
};

const parseVariantPayload = (value) => {
  if (value === undefined) return undefined;

  let variants = value;
  if (typeof variants === "string") {
    try {
      variants = JSON.parse(variants);
    } catch {
      throw createVariantError(400, "Variants must be valid JSON.");
    }
  }

  if (!Array.isArray(variants)) {
    throw createVariantError(400, "Variants must be an array.");
  }

  const ids = new Set();
  const skus = new Set();

  return variants.map((input) => {
    const idValue = input && typeof input === "object" ? input.id : undefined;
    const id = idValue === undefined || idValue === null || idValue === ""
      ? undefined
      : typeof idValue === "number" || typeof idValue === "string"
        ? Number(idValue)
        : NaN;

    if (id !== undefined) {
      if (!Number.isSafeInteger(id) || id <= 0) {
        throw createVariantError(400, "Variant ID must be a positive integer.");
      }
      if (ids.has(id)) {
        throw createVariantError(400, "A variant cannot be submitted more than once.");
      }
      ids.add(id);
    }

    const data = normalizeVariantData(input);
    if (data.sku) {
      if (skus.has(data.sku)) {
        throw createVariantError(409, "SKU already exists.");
      }
      skus.add(data.sku);
    }

    return { id, data };
  });
};

const synchronizeProductVariants = async (
  productId,
  variants,
  transaction,
) => {
  const existingVariants = await ProductVariant.findAll({
    where: { productId },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
  const existingById = new Map(
    existingVariants.map((variant) => [variant.id, variant]),
  );
  const submittedIds = new Set();
  const savedVariants = [];

  for (const { id, data } of variants) {
    if (id !== undefined) {
      const variant = existingById.get(id);
      if (!variant) {
        throw createVariantError(
          400,
          "A submitted variant does not belong to this product.",
        );
      }
      submittedIds.add(id);
      await variant.update(data, { transaction });
      savedVariants.push(variant);
    } else {
      const variant = await ProductVariant.create(
        {
          productId,
          variantName: data.variantName,
          sku: data.sku ?? null,
          costPrice: data.costPrice ?? 0,
          sellingPrice: data.sellingPrice,
          isActive: data.isActive ?? true,
        },
        { transaction },
      );
      savedVariants.push(variant);
    }
  }

  const variantsToDelete = existingVariants.filter(
    (variant) => !submittedIds.has(variant.id),
  );
  const variantIdsToDelete = variantsToDelete.map((variant) => variant.id);

  if (variantIdsToDelete.length) {
    const references = {
      [Op.in]: variantIdsToDelete,
    };
    const [serialNumber, inventoryBatch] = await Promise.all([
      ProductSerialNumber.findOne({
        where: { variantId: references },
        transaction,
      }),
      InventoryBatch.findOne({
        where: { variantId: references },
        transaction,
      }),
    ]);

    if (serialNumber || inventoryBatch) {
      throw createVariantError(
        409,
        "A variant with serial numbers or inventory batches cannot be removed.",
      );
    }

    await ProductVariant.destroy({
      where: { id: { [Op.in]: variantIdsToDelete } },
      transaction,
    });
  }

  return savedVariants;
};

module.exports = {
  createVariantError,
  normalizeVariantData,
  parseVariantPayload,
  synchronizeProductVariants,
};
