"use strict";

const { createHash } = require("crypto");
const { redis } = require("../../../config/redis");

const getRevocationKey = (token) => {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    return `auth:revoked:${tokenHash}`;
};

const getTokenTtl = (expiresAt) => {
    if (!Number.isSafeInteger(expiresAt)) {
        throw new TypeError("Token expiration is required for revocation.");
    }

    const ttl = expiresAt - Math.floor(Date.now() / 1000);
    if (ttl <= 0) {
        throw new Error("Cannot revoke an expired token.");
    }

    return ttl;
};

const isTokenRevoked = async (token) => {
    return (await redis.exists(getRevocationKey(token))) > 0;
};

const revokeToken = async (token, expiresAt) => {
    await redis.setEx(getRevocationKey(token), getTokenTtl(expiresAt), "1");
};

module.exports = { isTokenRevoked, revokeToken };
