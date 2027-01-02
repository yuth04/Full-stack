
"use strict";

const router = require("express").Router();

const authRoutes = require("../modules/auth/auth.routes");
const sessionRoutes = require("./session.routes");
const protectedRoutes = require("./protected.route");
const publicRoutes = require("../modules/client/client.routes");

// Public routes
router.use("/auth", authRoutes);
router.use("/public", publicRoutes);

// Protected routes
router.use("/", protectedRoutes);
router.use("/sessions", sessionRoutes);

module.exports = router;
