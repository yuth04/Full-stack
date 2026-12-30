"use strict";

const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { redis } = require("../../../../config/redis");
const { ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL } = require("../constants/auth.constants");
const authRepository = require("../repositories/auth.repostiory");
const { ensureRedis } = require("./token-revocation.service");

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;

if (!ACCESS_SECRET) {
    throw new Error("JWT_SECRET (or JWT_ACCESS_SECRET) is required");
}

class TokenError extends Error {
    constructor(message, statusCode = 401) {
        super(message);
        this.name = "TokenError";
        this.statusCode = statusCode;
    }
}

const hashJti = (jti) =>
    crypto.createHash("sha256").update(String(jti)).digest("hex");

const refreshKey = (jti) => `auth:refresh:${jti}`;

const generateAccessToken = (user) =>
    jwt.sign(
        {
            sub: String(user.id),
            id: user.id,
            roleId: user.roleId ?? user.role?.id ?? null,
            email: user.email,
        },
        ACCESS_SECRET,
        { algorithm: "HS256", expiresIn: ACCESS_TOKEN_TTL }
    );

const generateRefreshToken = async (user) => {
    const jti = crypto.randomUUID();

    const token = jwt.sign(
        { sub: String(user.id), jti },
        REFRESH_SECRET || ACCESS_SECRET,
        { algorithm: "HS256", expiresIn: REFRESH_TOKEN_TTL }
    );

    if (await ensureRedis()) {
        await redis.set(refreshKey(jti), String(user.id), { EX: REFRESH_TOKEN_TTL });
    }

    return { token, jti, jtiHash: hashJti(jti) };
};

const createTokenPair = async (user) => {
    const accessToken = generateAccessToken(user);
    const refresh = await generateRefreshToken(user);

    return {
        accessToken,
        refreshToken: refresh.token,
        refreshJti: refresh.jti,
        refreshTokenJtiHash: refresh.jtiHash,
        accessTokenExpiresIn: ACCESS_TOKEN_TTL,
        refreshTokenExpiresIn: REFRESH_TOKEN_TTL,
    };
};

const rotateRefreshToken = async (token) => {
    let decoded;

    try {
        decoded = jwt.verify(token, REFRESH_SECRET || ACCESS_SECRET, {
            algorithms: ["HS256"],
        });
    } catch {
        throw new TokenError("Invalid or expired refresh token");
    }

    if (!decoded.sub || !decoded.jti) {
        throw new TokenError("Invalid refresh token");
    }

    if (!(await ensureRedis())) {
        throw new TokenError("Session service unavailable", 503);
    }

    const key = refreshKey(decoded.jti);
    const storedUserId = await redis.get(key);

    if (!storedUserId || storedUserId !== String(decoded.sub)) {
        throw new TokenError("Refresh token revoked or expired");
    }

    const user = await authRepository.findUserByIdWithRole(decoded.sub);
    if (!user || !user.isActive) {
        throw new TokenError("Session invalid");
    }

    if (!user.role || !user.role.isActive) {
        throw new TokenError("Your role is inactive or unavailable", 403);
    }

    const tokens = await createTokenPair(user);
    await redis.del(key);

    return {
        tokens,
        previousJtiHash: hashJti(decoded.jti),
    };
};

const revokeRefreshToken = async (token) => {
    try {
        const decoded = jwt.verify(token, REFRESH_SECRET || ACCESS_SECRET, {
            algorithms: ["HS256"],
        });
        if (decoded.jti && (await ensureRedis())) {
            await redis.del(refreshKey(decoded.jti));
        }
    } catch {
        // expired or invalid tokens cannot be used
    }
};

module.exports = {
    createTokenPair,
    rotateRefreshToken,
    revokeRefreshToken,
    refreshKey,
    TokenError,
};