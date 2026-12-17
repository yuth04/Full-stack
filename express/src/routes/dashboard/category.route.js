const express = require('express');
const router = express.Router();
const upload = require("../../middleware/upload");
const authorizePermission = require("../../middleware/authorizePermission");
// import controller
const { getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getById, } = require('../../controllers/dashboard/categoryController');
// 
router.get('/', authorizePermission("category.read"), getCategories);
router.get('/:id', authorizePermission("category.read"), getById);
router.post('/', authorizePermission("category.create"), upload.single("logo"), createCategory);
router.put('/:id', authorizePermission("category.update"), upload.single("logo"), updateCategory);
router.delete('/:id', authorizePermission("category.delete"), deleteCategory);



module.exports = router;
