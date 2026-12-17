
"use strict";

const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { redis } = require("../../../config/redis");

const ACCESS_TOKEN_TTL = 15 * 60;
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60;

const ACCESS_SECRET = process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

const refreshKey = (jti) => `auth:refresh:${jti}`;

const generateAccessToken = (user) => {
  return jwt.sign(
    { sub: String(user.id) },
    ACCESS_SECRET,
    {
      algorithm: "HS256",
      expiresIn: ACCESS_TOKEN_TTL,
    }
  );
};

const generateRefreshToken = async (user) => {
  const jti = crypto.randomUUID();

  const token = jwt.sign(
    {
      sub: String(user.id),
      jti,
    },
    REFRESH_SECRET,
    {
      algorithm: "HS256",
      expiresIn: REFRESH_TOKEN_TTL,
    }
  );

  await redis.set(
    refreshKey(jti),
    String(user.id),
    { EX: REFRESH_TOKEN_TTL }
  );

  return token;
};

const createTokenPair = async (user) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = await generateRefreshToken(user);

  return { accessToken, refreshToken };
};

const rotateRefreshToken = async (token) => {
  const decoded = jwt.verify(token, REFRESH_SECRET, {
    algorithms: ["HS256"],
  });

  if (!decoded.sub || !decoded.jti) {
    throw new Error("Invalid refresh token");
  }

  const key = refreshKey(decoded.jti);
  const storedUserId = await redis.get(key);

  if (!storedUserId || storedUserId !== String(decoded.sub)) {
    throw new Error("Refresh token revoked or expired");
  }

  // Remove the previous refresh token.
  await redis.del(key);

  const user = { id: decoded.sub };

  return createTokenPair(user);
};

const revokeRefreshToken = async (token) => {
  try {
    const decoded = jwt.verify(token, REFRESH_SECRET, {
      algorithms: ["HS256"],
    });

    if (decoded.jti) {
      await redis.del(refreshKey(decoded.jti));
    }
  } catch {
    // Expired or invalid tokens cannot be used.
  }
};

module.exports = {
  createTokenPair,
  rotateRefreshToken,
  revokeRefreshToken,
};
