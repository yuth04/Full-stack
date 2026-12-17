"use strict";

const express = require("express");
const authorizePermission = require("../../middleware/authorizePermission");
const orderController = require("../../controllers/dashboard/orderController");

const router = express.Router();

router.get("/", authorizePermission("order.read"), orderController.listOrders);
router.post(
  "/payments/:paymentId/confirm",
  authorizePermission("payment.confirm"),
  orderController.confirmPayment,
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
router.post(
  "/:id/payments",
  authorizePermission("payment.create"),
  orderController.addPayment,
);

module.exports = router;
