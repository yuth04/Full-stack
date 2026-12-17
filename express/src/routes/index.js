const router = require('express').Router();

router.use('/auth', require('./auth/autch.route'));
router.use('/dashboard', require('./dashboard'));
router.use('/public', require('./website'));
router.use('/', require('./protected.route'));

module.exports = router;