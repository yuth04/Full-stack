"use strict";

const express = require("express");
const corsMiddleware = require("../../middleware/apiCors");
const productRoutes = require("./products/clientProduct.routes");
const categoryRoutes = require("./categories/clientCategory.routes");
const brandRoutes = require("./brands/clientBrand.routes");
const router = express.Router();

router.use(corsMiddleware);

router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/brands", brandRoutes);

module.exports = router;