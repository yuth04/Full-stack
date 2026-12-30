"use strict";

const express = require("express");
const router = express.Router();

const authorizePermission = require("../../../middleware/authorizePermission");
const controller = require("./controller/laptopSpecification.controller");
const authenticate = require("../../../middleware/authMiddleware");
router.use(authenticate);
router.get(
    "/",
    authorizePermission("laptop_specification.read"),
    controller.getLaptopSpecifications,
);
router.get(
    "/:id",
    authorizePermission("laptop_specification.read"),
    controller.getLaptopSpecificationById,
);
router.post(
    "/",
    authorizePermission("laptop_specification.create"),
    controller.createLaptopSpecification,
);
router.put(
    "/:id",
    authorizePermission("laptop_specification.update"),
    controller.updateLaptopSpecification,
);
router.delete(
    "/:id",
    authorizePermission("laptop_specification.delete"),
    controller.deleteLaptopSpecification,
);

module.exports = router;