const router = require('express').Router();
const authRoutes = require('../modules/auth/auth.routes')
router.use("/auth", authRoutes);
router.use('/public', require('../modules/client/client.routes'));
router.use('/', require('./protected.route'));

module.exports = router;