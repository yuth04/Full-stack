"use strict";

const { createHash } = require("crypto");
const { redis, connectRedis } = require("../../../../config/redis");

const ensureRedis = async () => {
    if (redis.isReady) return true;
    try { await connectRedis(); return redis.isReady === true; } catch { return false; }
};

const getRevocationKey = (token) => {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    return `auth:revoked:${tokenHash}`;
};

const getTokenTtl = (expiresAt) => {
    if (!Number.isSafeInteger(expiresAt)) {
        throw new TypeError("Token expiration is required for revocation.");
    }
    const ttl = expiresAt - Math.floor(Date.now() / 1000);
    if (ttl <= 0) throw new Error("Cannot revoke an expired token.");
    return ttl;
};

const isTokenRevoked = async (token) => {
    if (!(await ensureRedis())) return false; // fail-open
    try {
        return (await redis.exists(getRevocationKey(token))) > 0;
    } catch (err) {
        console.error("[AUTH] isTokenRevoked fail-open:", err.message);
        return false;
    }
};

const revokeToken = async (token, expiresAt) => {
    if (!(await ensureRedis())) return;
    await redis.set(
        getRevocationKey(token),
        "1",
        { EX: getTokenTtl(expiresAt) },
    );
};

module.exports = { isTokenRevoked, revokeToken };