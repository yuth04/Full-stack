"use strict";

const express = require("express");
const router = express.Router();

const { login, getMe, logout, verifyResetOtp, forgotPassword, resetPassword } = require("./controller/auth.controller");
const authenticate = require("../../middleware/authMiddleware");
const { loginRateLimiter, checkLoginLockout } = require("../../middleware/loginRateLimiter");
const authController = require("./controller/auth.controller")
router.post("/login", loginRateLimiter, checkLoginLockout, login);
router.get("/me", authenticate, getMe);
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);
router.post("/logout", authenticate, logout);
router.post("/refresh", authController.refresh);
module.exports = router;