"use strict";

const express = require("express");
const router = express.Router({ mergeParams: true });

const authorizePermission = require("../../../middleware/authorizePermission");
const variantController = require("./controller/productVariant.controller");
const authenticate = require("../../../middleware/authMiddleware");
router.use(authenticate);

router.get(
    "/",
    authorizePermission("product_variant.read"),
    variantController.getAllProductVariants,
);

router.get(
    "/product/:productId",
    authorizePermission("product_variant.read"),
    variantController.getProductVariantsByProduct,
);
router.post(
    "/",
    authorizePermission("product_variant.create"),
    variantController.createProductVariant,
);
router.put(
    "/:id",
    authorizePermission("product_variant.update"),
    variantController.updateProductVariant,
);
router.delete(
    "/:id",
    authorizePermission("product_variant.delete"),
    variantController.deleteProductVariant,
);

module.exports = router;