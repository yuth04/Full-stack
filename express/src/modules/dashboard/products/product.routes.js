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
router.use(authenticate);
/* -------- Image upload (literal path first) -------- */
router.post(
    "/upload-image",
    authorizePermission("product.create"),
    upload.single("image"),
    productImageController.uploadSingleImage,
);

/* -------- Variants must come before /:id -------- */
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
    authorizeProductVariantChanges("create"),
    upload.single("image"),
    productController.createProduct,
);
router.put(
    "/:id",
    authorizePermission("product.update"),
    authorizeProductVariantChanges("update"),
    upload.single("image"),
    productController.updateProduct,
);
router.delete(
    "/:id",
    authorizePermission("product.delete"),
    productController.deleteProduct,
);

module.exports = router;