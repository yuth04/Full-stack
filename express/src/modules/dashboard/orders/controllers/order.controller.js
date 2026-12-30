"use strict";

const orderService = require("../services/order.service");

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
      message: "The request conflicts with an existing order or payment record.",
    });
  }
  console.error(message, error);
  return res.status(500).json({ success: false, message });
};

// ─── POS Walk-in (existing endpoint: POST /orders) ──────────────────────────

const createOrder = async (req, res) => {
  try {
    const { warehouseId, locationId, items, payments, notes } = req.body || {};
    const result = await orderService.createWalkInOrder({
      idempotencyKey: req.get("Idempotency-Key"),
      warehouseId,
      locationId,
      items,
      payments,
      notes,
      performedById: req.user.id,
      permissions: req.permissions || [],
    });

    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate
        ? "This order was already created."
        : "Walk-in order created successfully.",
      data: result.order,
    });
  } catch (error) {
    return sendError(res, error, "Failed to create order.");
  }
};

// ─── Online COD (new endpoint: POST /orders/online) ─────────────────────────

const createOnlineOrder = async (req, res) => {
  try {
    const { warehouseId, customerId, items, shippingAddress, notes } =
      req.body || {};
    const result = await orderService.createOnlineOrder({
      idempotencyKey: req.get("Idempotency-Key"),
      warehouseId,
      customerId: customerId ?? req.user.id, // customer is the logged-in user by default
      items,
      shippingAddress,
      notes,
      performedById: req.user.id,
      permissions: req.permissions || [],
    });

    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate
        ? "This order was already created."
        : "Online COD order created successfully.",
      data: result.order,
    });
  } catch (error) {
    return sendError(res, error, "Failed to create online order.");
  }
};

// ─── Other handlers (unchanged) ─────────────────────────────────────────────

const listOrders = async (req, res) => {
  try {
    const result = await orderService.listOrders({
      page: req.query.page,
      limit: req.query.limit,
      search: req.query.search,
      orderType: req.query.orderType,
      status: req.query.status,
      paymentStatus: req.query.paymentStatus,
      from: req.query.from,
      to: req.query.to,
    });
    return res.status(200).json({
      success: true,
      message: "Orders fetched successfully.",
      ...result,
    });
  } catch (error) {
    return sendError(res, error, "Failed to fetch orders.");
  }
};

const getOrder = async (req, res) => {
  try {
    const data = await orderService.getOrder(req.params.id, {
      includePayments: (req.permissions || []).includes("payment.read"),
    });
    return res.status(200).json({
      success: true,
      message: "Order fetched successfully.",
      data,
    });
  } catch (error) {
    return sendError(res, error, "Failed to fetch order.");
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const result = await orderService.updateOrderStatus({
      orderId: req.params.id,
      status: req.body?.status,
      performedById: req.user.id,
    });
    return res.status(200).json({
      success: true,
      message: result.duplicate
        ? "Order status was already set."
        : "Order status updated successfully.",
      data: result.order,
    });
  } catch (error) {
    return sendError(res, error, "Failed to update order status.");
  }
};

const addPayment = async (req, res) => {
  try {
    const result = await orderService.addPayment({
      orderId: req.params.id,
      payment: req.body,
      idempotencyKey: req.get("Idempotency-Key"),
      performedById: req.user.id,
    });
    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      message: result.duplicate
        ? "This payment was already recorded."
        : "Payment recorded successfully.",
      data: result.payment,
    });
  } catch (error) {
    return sendError(res, error, "Failed to record payment.");
  }
};

const confirmPayment = async (req, res) => {
  try {
    const data = await orderService.confirmPayment({
      paymentId: req.params.paymentId,
      performedById: req.user.id,
    });
    return res.status(200).json({
      success: true,
      message: "Payment confirmed successfully.",
      data,
    });
  } catch (error) {
    return sendError(res, error, "Failed to confirm payment.");
  }
};

module.exports = {
  createOrder,
  createOnlineOrder,
  listOrders,
  getOrder,
  updateOrderStatus,
  addPayment,
  confirmPayment,
};