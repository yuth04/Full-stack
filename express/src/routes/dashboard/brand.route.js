const express = require('express');
const router = express.Router();
const upload = require("../../middleware/upload");
const authorizePermission = require("../../middleware/authorizePermission");
const { getBrands, getBrandById, createBrand, updateBrand, deleteBrand } = require("../../controllers/dashboard/brandController");

router.get('/', authorizePermission("brand.read"), getBrands);
router.get('/:id', authorizePermission("brand.read"), getBrandById);
router.post('/', authorizePermission("brand.create"), upload.single("logo"), createBrand);
router.put('/:id', authorizePermission("brand.update"), upload.single("logo"), updateBrand);
router.delete('/:id', authorizePermission("brand.delete"), deleteBrand);

module.exports = router;