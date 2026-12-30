const router = require('express').Router();
const authRoutes = require('../modules/auth/auth.routes')
const sessionRoutes = require('./session.routes');
router.use("/auth", authRoutes);
router.use('/public', require('../modules/client/client.routes'));
router.use('/', require('./protected.route'));
router.use("/sessions", sessionRoutes);
module.exports = router;