
const express = require("express");
const router = express.Router();
const authorizePermission = require("../../middleware/authorizePermission");

const {
  getProductVariants,
  getProductVariantById,
  createProductVariant,
  updateProductVariant,
  deleteProductVariant,
  getBySku,
} = require("../../controllers/dashboard/productVariantController");

router.get("/", authorizePermission("product_variant.read"), getProductVariants);
router.get("/search", authorizePermission("product_variant.read"), getBySku);
router.get("/:id", authorizePermission("product_variant.read"), getProductVariantById);
router.post("/", authorizePermission("product_variant.create"), createProductVariant);
router.put("/:id", authorizePermission("product_variant.update"), updateProductVariant);
router.delete("/:id", authorizePermission("product_variant.delete"), deleteProductVariant);

module.exports = router;
