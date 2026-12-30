"use strict";

const express = require("express");
const router = express.Router();

const upload = require("../../../middleware/upload");
const authorizePermission = require("../../../middleware/authorizePermission");

const categoryController = require("./controller/category.controller");
const authenticate = require("../../../middleware/authMiddleware");
router.use(authenticate);
router.get(
    "/",
    authorizePermission("category.read"),
    categoryController.getCategories,
);
router.get(
    "/:id",
    authorizePermission("category.read"),
    categoryController.getById,
);
router.post(
    "/",
    authorizePermission("category.create"),
    upload.single("logo"),
    categoryController.createCategory,
);
router.put(
    "/:id",
    authorizePermission("category.update"),
    upload.single("logo"),
    categoryController.updateCategory,
);
router.delete(
    "/:id",
    authorizePermission("category.delete"),
    categoryController.deleteCategory,
);

module.exports = router;