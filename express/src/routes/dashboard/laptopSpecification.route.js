
const express = require("express");
const router = express.Router();
const authorizePermission = require("../../middleware/authorizePermission");

const {
  getLaptopSpecifications,
  getLaptopSpecificationById,
  createLaptopSpecification,
  updateLaptopSpecification,
  deleteLaptopSpecification,
} = require("../../controllers/dashboard/laptopSpecificationController");

router.get("/", authorizePermission("laptop_specification.read"), getLaptopSpecifications);
router.get("/:id", authorizePermission("laptop_specification.read"), getLaptopSpecificationById);
router.post("/", authorizePermission("laptop_specification.create"), createLaptopSpecification);
router.put("/:id", authorizePermission("laptop_specification.update"), updateLaptopSpecification);
router.delete("/:id", authorizePermission("laptop_specification.delete"), deleteLaptopSpecification);

module.exports = router;
