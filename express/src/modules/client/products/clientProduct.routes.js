"use strict";

const express = require("express");
const router = express.Router();
const controller = require("./controller/clientProduct.controller");

router.get("/", controller.listProducts);
router.get("/:slug", controller.getProductBySlug);
router.get("/:slug/availability", controller.getProductAvailability);

module.exports = router;