"use strict";

const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/authorizePermission");

const dashboardRoutes = require("../modules/dashboard/dashboard.routes");
const profileRoutes = require("../modules/client/profile/profile.routes");

// Protect everything below this line
router.use(authenticate);

// Dashboard
router.get(
    "/dashboard",
    authorizePermission("dashboard.read"),
    (req, res) => {
        return res.status(200).json({
            success: true,
            message: "Welcome to VENDO Dashboard",
            user: {
                id: req.user.id,
                roleId: req.user.roleId,
            },
        });
    },
);

router.use("/dashboard", dashboardRoutes);
router.use("/profile", profileRoutes);

module.exports = router;