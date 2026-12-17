"use strict";

const posService = require("../../services/pos/posService");
const orderService = require("../../services/order/orderService");

const sendError = (res, error, message) => {
  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }
  if (
    error.name === "SequelizeUniqueConstraintError" ||
    error.name === "SequelizeForeignKeyConstraintError"
  ) {
    return res.status(409).json({
      success: false,
      message: "The request conflicts with an existing order or inventory record.",
    });
  }
  console.error(message, error);
  return res.status(500).json({ success: false, message });
};

const getPositiveInteger = (value, label, defaultValue) => {
  if (value === undefined && defaultValue !== undefined) return defaultValue;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw Object.assign(new Error(`${label} must be a positive integer.`), {
      statusCode: 400,
    });
  }
  return parsed;
};

const listWarehouses = async (_req, res) => {
  try {
    const data = await posService.listWarehouses();
    return res.status(200).json({
      success: true,
      message: "POS warehouses fetched successfully.",
      data,
    });
  } catch (error) {
    return sendError(res, error, "Failed to fetch POS warehouses.");
  }
};

const getCatalog = async (req, res) => {
  try {
    const locationId = req.query.locationId === "none"
      ? null
      : getPositiveInteger(req.query.locationId, "Location ID");
    const categoryId = req.query.categoryId === undefined
      ? null
      : getPositiveInteger(req.query.categoryId, "Category ID");
    const page = getPositiveInteger(req.query.page, "Page", 1);
    const limit = Math.min(getPositiveInteger(req.query.limit, "Limit", 24), 100);
    const search = String(req.query.search || "").trim();
    if (search.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search text must be 100 characters or fewer.",
      });
    }
    const data = await posService.getCatalog({
      warehouseId: getPositiveInteger(req.query.warehouseId, "Warehouse ID"),
      locationId,
      categoryId,
      search,
      page,
      limit,
    });
    return res.status(200).json({
      success: true,
      message: "POS catalog fetched successfully.",
      ...data,
    });
  } catch (error) {
    return sendError(res, error, "Failed to fetch POS catalog.");
  }
};

const checkout = async (req, res) => {
  try {
    const result = await orderService.createOrder({
      ...req.body,
      idempotencyKey: req.get("Idempotency-Key"),
      performedById: req.user.id,
      permissions: req.permissions || [],
    });
    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate
        ? "This checkout was already processed."
        : "POS order created successfully.",
      data: result.order,
    });
  } catch (error) {
    return sendError(res, error, "Failed to create POS order.");
  }
};

module.exports = { checkout, getCatalog, listWarehouses };
