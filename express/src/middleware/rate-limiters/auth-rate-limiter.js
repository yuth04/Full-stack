"use strict";

const { redis } = require("../../../config/redis");

const MAX_FAILED_ATTEMPTS = Number(process.env.LOGIN_MAX_ATTEMPTS) || 5;
const LOCKOUT_TTL = Number(process.env.LOGIN_LOCKOUT_SECONDS) || 15 * 60;

const failureKey = (email) => `auth:login:fail:${email}`;

const recordFailedLogin = async (email) => {
    const key = failureKey(email);
    const count = await redis.incr(key);
    if (count === 1) {
        await redis.expire(key, LOCKOUT_TTL);
    }
    return count;
};

const clearFailedLogins = async (email) => {
    await redis.del(failureKey(email));
};

const checkLoginRateLimit = async (req, res, next) => {
    try {
        const email = (req.body?.email || "").trim().toLowerCase();
        if (!email) return next();

        const count = Number(await redis.get(failureKey(email))) || 0;
        if (count >= MAX_FAILED_ATTEMPTS) {
            return res.status(429).json({
                success: false,
                message: "Too many failed login attempts. Please try again later.",
            });
        }
        next();
    } catch {
        next();
    }
};

module.exports = { recordFailedLogin, clearFailedLogins, checkLoginRateLimit,  };