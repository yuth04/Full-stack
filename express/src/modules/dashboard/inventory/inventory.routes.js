"use strict";

const express = require("express");
const router = express.Router();

const authenticate = require("../../../middleware/authMiddleware");
const authorizePermission = require("../../../middleware/authorizePermission");
const controller = require("./controller/inventory.controller");

router.use(authenticate);

/* Overview + Balances + Ledger */
router.get("/overview", authorizePermission("inventory.read"), controller.getOverview);
router.get("/balances", authorizePermission("inventory.read"), controller.getBalances);
router.get("/ledger", authorizePermission("inventory.read"), controller.getLedger);

/* Warehouses */
router.get("/warehouses", authorizePermission("inventory.read"), controller.listWarehouses);
router.post("/warehouses", authorizePermission("inventory.create"), controller.createWarehouse);
router.put("/warehouses/:id", authorizePermission("inventory.update"), controller.updateWarehouse);

/* Stock actions */
router.post("/receive", authorizePermission("inventory.update"), controller.receiveStock);
router.post("/adjust", authorizePermission("inventory.update"), controller.adjustStock);

module.exports = router;