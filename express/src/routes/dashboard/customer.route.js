"use strict";

const express = require("express");
const authorizePermission = require("../../middleware/authorizePermission");
const customerController = require("../../controllers/dashboard/customerController");

const router = express.Router();

router.get(
  "/",
  authorizePermission("customer.read"),
  customerController.listCustomers,
);

module.exports = router;
