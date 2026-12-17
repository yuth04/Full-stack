"use strict";

const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const { redis, connectRedis } = require("../../config/redis");

function createRedisStore(prefix) {
  return new RedisStore({
    prefix,
    sendCommand: async (...args) => {
      await connectRedis();
      return redis.sendCommand(args);
    },
  });
}

// Strict limit on sending/resending registration OTPs (e.g., 5 requests per 15 minutes per IP + email)
const sendRegisterOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  passOnStoreError: true,
  store: createRedisStore("aero:rl:reg:send:"),
  keyGenerator: (req) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    const ip = ipKeyGenerator(req.ip);
    return email ? `${ip}:${email}` : ip;
  },
  handler: (_req, res) => {
    return res.status(429).json({
      success: false,
      message: "Too many verification codes requested. Please try again in 15 minutes.",
    });
  },
});

// Protects against guessing 6-digit OTPs (e.g., 10 attempts per 15 minutes per IP + email)
const verifyRegisterOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  passOnStoreError: true,
  store: createRedisStore("aero:rl:reg:verify:"),
  keyGenerator: (req) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    const ip = ipKeyGenerator(req.ip);
    return email ? `${ip}:${email}` : ip;
  },
  handler: (_req, res) => {
    return res.status(429).json({
      success: false,
      message: "Too many verification attempts. Please try again later.",
    });
  },
});

module.exports = {
  sendRegisterOtpLimiter,
  verifyRegisterOtpLimiter,
};