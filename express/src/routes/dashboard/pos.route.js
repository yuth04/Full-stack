"use strict";

const express = require("express");
const authorizePermission = require("../../middleware/authorizePermission");
const posController = require("../../controllers/dashboard/posController");

const router = express.Router();

router.get(
  "/warehouses",
  authorizePermission("pos.use"),
  posController.listWarehouses,
);
router.get(
  "/catalog",
  authorizePermission("pos.use"),
  posController.getCatalog,
);
router.post(
  "/checkout",
  authorizePermission("pos.use"),
  authorizePermission("order.create"),
  posController.checkout,
);

module.exports = router;
