"use strict";

const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const { redis, connectRedis } = require("../../config/redis");

const MAX_FAILED_LOGINS = 5;
const LOCKOUT_SECONDS = 15 * 60; // 15 minutes

const failedAttemptsKey = (email) =>
  `technova:auth:login:fail:${email.trim().toLowerCase()}`;

// 1. Burst & credential-stuffing limit per IP + email
const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  passOnStoreError: true,
  store: new RedisStore({
    prefix: "technova:rl:login:",
    sendCommand: async (...args) => {
      await connectRedis();
      return redis.sendCommand(args);
    },
  }),
  keyGenerator: (req) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    const ip = ipKeyGenerator(req.ip);
    return email ? `${ip}:${email}` : ip;
  },
  handler: (_req, res) => {
    return res.status(429).json({
      success: false,
      message: "Too many login attempts. Please try again in 15 minutes.",
    });
  },
});

// 2. Check if target email is currently locked out before password check
async function checkLoginLockout(req, res, next) {
  try {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    if (!email) return next();

    await connectRedis();
    const key = failedAttemptsKey(email);
    const rawCount = await redis.get(key);
    const attempts = Number(rawCount || 0);

    if (attempts >= MAX_FAILED_LOGINS) {
      const ttl = await redis.ttl(key);
      const minutesLeft = ttl > 0 ? Math.ceil(ttl / 60) : 15;

      return res.status(429).json({
        success: false,
        message: `Account temporarily locked due to failed login attempts. Try again in ${minutesLeft} minute(s).`,
      });
    }

    return next();
  } catch (error) {
    // Fail open on transient Redis errors so legitimate logins are not blocked
    console.error("checkLoginLockout error:", error);
    return next();
  }
}

async function recordFailedLogin(email) {
  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  if (!normalizedEmail) return;

  await connectRedis();
  const key = failedAttemptsKey(normalizedEmail);
  const count = await redis.incr(key);

  if (count === 1) {
    await redis.expire(key, LOCKOUT_SECONDS);
  }
}

async function clearFailedLogins(email) {
  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  if (!normalizedEmail) return;

  await connectRedis();
  await redis.del(failedAttemptsKey(normalizedEmail));
}

module.exports = {
  loginRateLimiter,
  checkLoginLockout,
  recordFailedLogin,
  clearFailedLogins,
};