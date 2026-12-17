"use strict";

const express = require("express");
const router = express.Router();

const upload = require("../../middleware/upload");
const authorizePermission = require("../../middleware/authorizePermission");
const {
  uploadSingleImage,
} = require("../../controllers/dashboard/upload.controller");

router.post(
  "/image",
  authorizePermission("product.create", "product.update", "brand.create", "brand.update"),
  upload.single("image"),
  uploadSingleImage,
);

module.exports = router;
