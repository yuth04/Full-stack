"use strict";

const express = require("express");
const corsMiddleware = require("../../middleware/apiCors"); 
const websiteController = require("../../controllers/website/websiteController");

const router = express.Router();

router.use(corsMiddleware);
router.get("/products", websiteController.listProducts);
router.get(
  "/products/:slug/availability",
  websiteController.getProductAvailability,
);
router.get("/products/:slug", websiteController.getProductBySlug);
router.get("/categories", websiteController.listCategories);
router.get(
  "/categories/:slug/products",
  websiteController.listCategoryProducts,
);
router.get("/brands", websiteController.listBrands);

module.exports = router;