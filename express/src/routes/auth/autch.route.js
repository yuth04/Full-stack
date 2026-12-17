
"use strict";

const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getMe,
  logout,
  verifyRegisterOtp,
} = require("../../controllers/auth/authController");

const authenticate = require("../../middleware/authMiddleware");

const {
  loginRateLimiter,
  checkLoginLockout,
} = require("../../middleware/loginRateLimiter");

const {
  sendRegisterOtpLimiter,
  verifyRegisterOtpLimiter,
} = require("../../middleware/rateLimiters");

// Registration: validate input and send OTP
router.post(
  "/register",
  sendRegisterOtpLimiter,
  register
);

// Verify OTP and create account
router.post(
  "/register/verify-otp",
  verifyRegisterOtpLimiter,
  verifyRegisterOtp
);

// Login
router.post(
  "/login",
  loginRateLimiter,
  checkLoginLockout,
  login
);

// Authenticated user
router.get("/me", authenticate, getMe);
router.post("/logout", authenticate, logout);

module.exports = router;
