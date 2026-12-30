
"use strict";

const express = require("express");

const controller = require("./controller/pos.controller");

const authenticate = require("../../../middleware/authMiddleware");
const authorizePermission = require("../../../middleware/authorizePermission");

const router = express.Router();

router.use(authenticate);

router.get(
    "/warehouses",
    authorizePermission("pos.use"),
    controller.listWarehouses
);

router.get(
    "/catalog",
    authorizePermission("pos.use"),
    controller.getCatalog
);

router.post(
    "/checkout",
    authorizePermission("pos.use"),
    authorizePermission("order.create"),
    controller.checkout
);

module.exports = router;
