"use strict";

const getStorefrontWarehouseIds = () => {
  const raw = process.env.STOREFRONT_WAREHOUSE_IDS;
  if (!raw || !raw.trim()) {
    throw Object.assign(
      new Error("Public stock availability is not configured."),
      { statusCode: 503 },
    );
  }

  const values = raw.split(",").map((value) => value.trim());
  const warehouseIds = values.map((value) => Number(value));
  if (
    values.some((value) => !/^[1-9]\d*$/.test(value)) ||
    warehouseIds.some((id) => !Number.isSafeInteger(id)) ||
    new Set(warehouseIds).size !== warehouseIds.length
  ) {
    throw Object.assign(
      new Error("Public stock availability is not configured correctly."),
      { statusCode: 503 },
    );
  }

  return warehouseIds;
};

const getStorefrontAllowedOrigins = () => {
  const raw = process.env.STOREFRONT_ALLOWED_ORIGINS;
  if (!raw && process.env.NODE_ENV === "production") {
    throw new Error("STOREFRONT_ALLOWED_ORIGINS must be configured in production.");
  }

  const origins = raw
    ? raw.split(",").map((origin) => origin.trim()).filter(Boolean)
    : ["http://localhost:3000"];
  if (origins.length === 0) {
    throw new Error("STOREFRONT_ALLOWED_ORIGINS must contain at least one origin.");
  }

  for (const origin of origins) {
    let parsed;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error("STOREFRONT_ALLOWED_ORIGINS contains an invalid origin.");
    }

    if (
      !["http:", "https:"].includes(parsed.protocol) ||
      parsed.origin !== origin
    ) {
      throw new Error("STOREFRONT_ALLOWED_ORIGINS must contain origins only.");
    }
  }

  return origins;
};

module.exports = {
  getStorefrontWarehouseIds,
  getStorefrontAllowedOrigins,
};
