"use strict";

const express = require("express");
const router = express.Router();

const authenticate = require("../../../middleware/authMiddleware");
const authorizePermission = require("../../../middleware/authorizePermission");
const authorizeProductVariantChanges = require("../../../middleware/authorizeProductVariantChanges");
const upload = require("../../../middleware/upload");

const productImageController = require("./controller/productImage.controller");
const productController = require("./controller/products.controller");
const variantRoutes = require("./productVariant.routes");

// Protect ALL product routes
router.use(authenticate);

/* -------- Image upload -------- */
router.post(
    "/upload-image",
    authorizePermission("product.create"),
    upload.single("image"),
    productImageController.uploadSingleImage,
);

/* -------- Product variants -------- */
router.use("/:productId/variants", variantRoutes);

/* -------- Products CRUD -------- */
router.get(
    "/",
    authorizePermission("product.read"),
    productController.getProducts,
);

router.get(
    "/:id",
    authorizePermission("product.read"),
    productController.getById,
);

router.post(
    "/",
    authorizePermission("product.create"),
    upload.single("image"),
    authorizeProductVariantChanges("create"),
    productController.createProduct,
);

router.put(
    "/:id",
    authorizePermission("product.update"),
    upload.single("image"),
    authorizeProductVariantChanges("update"),
    productController.updateProduct,
);

router.delete(
    "/:id",
    authorizePermission("product.delete"),
    productController.deleteProduct,
);

module.exports = router;