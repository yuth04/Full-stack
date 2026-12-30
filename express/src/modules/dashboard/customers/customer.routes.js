"use strict";

const express = require("express");
const router = express.Router();

const authenticate = require("../../../middleware/authMiddleware");
const authorizePermission = require("../../../middleware/authorizePermission");

const customerController = require("./controllers/customer.controller");
const {
  validateListCustomers,
  validateCustomerId,
  validateActiveStatusUpdate,
} = require("./validators/customer.validation");

router.use(authenticate);

router.get(
  "/",
  authorizePermission("user.read"), 
  validateListCustomers,
  customerController.list
);

// GET /api/admin/customers/:id
router.get(
  "/:id",
  authorizePermission("user.read"),
  validateCustomerId,
  customerController.getById
);


router.patch(
  "/:id/status",
  authorizePermission("user.update"), // or "customer.update"
  validateCustomerId,
  validateActiveStatusUpdate,
  customerController.updateActiveStatus
);

module.exports = router;