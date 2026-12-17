"use strict";

const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authMiddleware");
const authorizePermission = require("../middleware/authorizePermission");

// Protected dashboard route
router.get("/dashboard", authenticate, authorizePermission("dashboard.read"), (req, res) => {
    return res.status(200).json({
        success: true,
        message: "Welcome to VENDO Dashboard",
        user: {
            id: req.user.id,
        },
    });
});

// Protected profile route
router.get("/profile", authenticate, (req, res) => {
    return res.status(200).json({
        success: true,
        message: "You accessed your protected profile",
        userId: req.user.id,
    });
});

module.exports = router;