"use strict";

const express = require("express");

const authenticate = require("../../../middleware/authMiddleware");
const authorizePermission = require("../../../middleware/authorizePermission");

const orderController = require("./controllers/order.controller");

const router = express.Router();

router.use(authenticate);

// ─── Order creation ─────────────────────────────────────────────────────────

// Walk-in POS order (customerId is rejected / always null)
router.post(
    "/",
    authorizePermission("order.create"),
    orderController.createOrder,
);

// Online COD order (requires customerId + shippingAddress)
router.post(
    "/online",
    authorizePermission("order.create"),
    orderController.createOnlineOrder,
);

// ─── Order management ───────────────────────────────────────────────────────

router.get(
    "/",
    authorizePermission("order.read"),
    orderController.listOrders,
);

router.get(
    "/:id",
    authorizePermission("order.read"),
    orderController.getOrder,
);

router.put(
    "/:id/status",
    authorizePermission("order.update"),
    orderController.updateOrderStatus,
);

// ─── Payments ───────────────────────────────────────────────────────────────

router.post(
    "/:id/payments",
    authorizePermission("payment.create"),
    orderController.addPayment,
);

router.post(
    "/payments/:paymentId/confirm",
    authorizePermission("payment.confirm"),
    orderController.confirmPayment,
);

module.exports = router;