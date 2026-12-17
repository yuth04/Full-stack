const express = require('express');
const router = express.Router();
const upload = require("../../middleware/upload");
const authorizePermission = require("../../middleware/authorizePermission");
const authorizeProductVariantChanges = require("../../middleware/authorizeProductVariantChanges");
// import controller
const { getProducts, getById, createProduct, updateProduct, deleteProduct } = require('../../controllers/dashboard/productController');
const {
    getProductVariantsByProduct,
    getProductVariantById,
    createProductVariant,
    updateProductVariant,
    deleteProductVariant,
} = require("../../controllers/dashboard/productVariantController");
// 
router.get('/', authorizePermission("product.read"), getProducts);
router.get('/:productId/variants', authorizePermission("product_variant.read"), getProductVariantsByProduct);
router.get('/:productId/variants/:id', authorizePermission("product_variant.read"), getProductVariantById);
router.post('/:productId/variants', authorizePermission("product_variant.create"), createProductVariant);
router.put('/:productId/variants/:id', authorizePermission("product_variant.update"), updateProductVariant);
router.delete('/:productId/variants/:id', authorizePermission("product_variant.delete"), deleteProductVariant);
router.get('/:id', authorizePermission("product.read"), getById);
router.post(
    "/",
    authorizePermission("product.create"),
    authorizeProductVariantChanges("create"),
    upload.single("image"),
    createProduct,
);

router.put(
    "/:id",
    authorizePermission("product.update"),
    authorizeProductVariantChanges("update"),
    upload.single("image"),
    updateProduct,
);
router.delete('/:id', authorizePermission("product.delete"), deleteProduct);



module.exports = router;