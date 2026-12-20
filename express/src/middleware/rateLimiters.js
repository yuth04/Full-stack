"use strict";

const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const { redis, connectRedis } = require("../../config/redis");

let connectPromise = null;

async function ensureRedisReady() {
  if (redis.isOpen && redis.isReady) {
    return;
  }

  if (!connectPromise) {
    connectPromise = (async () => {
      try {
        await connectRedis();

        if (!redis.isReady && typeof redis.once === "function") {
          await new Promise((resolve, reject) => {
            const onReady = () => {
              cleanup();
              resolve();
            };
            const onError = (err) => {
              cleanup();
              reject(err);
            };
            const cleanup = () => {
              redis.off?.("ready", onReady);
              redis.off?.("error", onError);
            };
            redis.once("ready", onReady);
            redis.once("error", onError);
          });
        }
      } finally {
        connectPromise = null;
      }
    })();
  }

  await connectPromise;
}

function createRedisStore(prefix) {
  return new RedisStore({
    prefix,
    sendCommand: async (...args) => {
      await ensureRedisReady();
      return redis.sendCommand(args);
    },
  });
}

function buildOtpKey(req) {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const ip = ipKeyGenerator(req.ip);
  return email ? `${ip}:${email}` : ip;
}

// Strict limit on sending/resending registration OTPs (5 requests per 15 min per IP + email)
const sendRegisterOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  passOnStoreError: true,
  store: createRedisStore("TechNova:rl:reg:send:"),
  keyGenerator: buildOtpKey,
  handler: (_req, res) => {
    return res.status(429).json({
      success: false,
      message:
        "Too many verification codes requested. Please try again in 15 minutes.",
    });
  },
});

// Protects against guessing 6-digit OTPs (10 attempts per 15 min per IP + email)
const verifyRegisterOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  passOnStoreError: true,
  store: createRedisStore("technova:rl:reg:verify:"),
  keyGenerator: buildOtpKey,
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