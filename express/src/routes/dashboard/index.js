const router = require('express').Router();
const authenticate = require("../../middleware/authMiddleware");
router.use(authenticate);
const uploadRoutes = require("../dashboard/upload.route")
router.use('/roles', require('./role.route'));
router.use('/permissions', require('./permission.route'));
router.use('/brands', require('./brand.route'));
router.use('/categories', require('./category.route'));
router.use('/laptop-specifications', require('./laptopSpecification.route'));
router.use('/products', require('./product.route'));
router.use('/product-variants', require('./productVariant.route'));
router.use('/staff', require('./staff.route'));
router.use('/developer', require('./developerTools.route'));
router.use('/inventory', require('./inventory.route'));
router.use('/pos', require('./pos.route'));
router.use('/orders', require('./order.route'));
router.use('/customers', require('./customer.route'));
router.use("/uploads", uploadRoutes);
module.exports = router;