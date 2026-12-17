"use strict";

const express = require("express");
const cors = require("cors");
const websiteController = require("../../controllers/website/websiteController");
const { getStorefrontAllowedOrigins } = require("../../services/website/storefrontConfig");

const router = express.Router();
const allowedOrigins = getStorefrontAllowedOrigins();

router.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.includes(origin));
  },
  methods: ["GET", "HEAD", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
  maxAge: 600,
}));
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