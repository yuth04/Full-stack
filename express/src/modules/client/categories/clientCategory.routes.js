"use strict";

const express = require("express");
const router = express.Router();

const controller = require("./controller/clientCategory.controller");
const productController = require("../products/controller/clientProduct.controller");

router.get("/", controller.listCategories);
router.get("/:slug/products", productController.listCategoryProducts);

module.exports = router;