"use strict";

const express = require("express");
const router = express.Router();

const authenticate = require("../../../middleware/authMiddleware");
const upload = require("../../../middleware/upload");
const authorizePermission = require("../../../middleware/authorizePermission");

const brandController = require("./controller/brand.controller");

router.use(authenticate);   

router.get("/", authorizePermission("brand.read"), brandController.getBrands);
router.get("/:id", authorizePermission("brand.read"), brandController.getBrandById);
router.post("/", authorizePermission("brand.create"), upload.single("logo"), brandController.createBrand);
router.put("/:id", authorizePermission("brand.update"), upload.single("logo"), brandController.updateBrand);
router.delete("/:id", authorizePermission("brand.delete"), brandController.deleteBrand);

module.exports = router;