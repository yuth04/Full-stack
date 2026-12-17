"use strict";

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
      message: "The request conflicts with an existing order or payment record.",
    });
  }
  console.error(message, error);
  return res.status(500).json({ success: false, message });
};

const getPagination = (req) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 20);
  if (!Number.isSafeInteger(page) || page <= 0) {
    throw Object.assign(new Error("Page must be a positive integer."), {
      statusCode: 400,
    });
  }
  if (!Number.isSafeInteger(limit) || limit <= 0) {
    throw Object.assign(new Error("Limit must be a positive integer."), {
      statusCode: 400,
    });
  }
  return { page, limit: Math.min(limit, 100) };
};

const listOrders = async (req, res) => {
  try {
    const result = await orderService.listOrders({
      ...getPagination(req),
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
  addPayment,
  confirmPayment,
  getOrder,
  listOrders,
  updateOrderStatus,
};
