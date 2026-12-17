"use strict";

const jwt = require("jsonwebtoken");
const { User, Role } = require("../../models");
const { isTokenRevoked } = require("../services/auth/tokenRevocation");

const COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "access_token";

const extractToken = (req) => {
    const cookieToken = req.cookies?.[COOKIE_NAME];
    if (typeof cookieToken === "string" && cookieToken.trim()) {
        return cookieToken.trim();
    }

    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
        const bearerToken = authHeader.slice(7).trim();
        if (bearerToken) {
            return bearerToken;
        }
    }

    return null;
};

const authenticate = async (req, res, next) => {
    if (!process.env.JWT_SECRET) {
        console.error("JWT_SECRET is missing");

        return res.status(500).json({
            success: false,
            message: "Authentication configuration error",
        });
    }

    const token = extractToken(req);

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication required",
        });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"],
        });
    } catch (error) {
        console.error("Authentication error:", error.name, error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
    }

    const userId = Number(decoded.sub);
    if (
        !/^\d+$/.test(String(decoded.sub || "")) ||
        !Number.isSafeInteger(userId) ||
        userId <= 0 ||
        !Number.isSafeInteger(decoded.exp)
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid authentication token",
        });
    }

    try {
        if (await isTokenRevoked(token)) {
            return res.status(401).json({
                success: false,
                message: "Token has been revoked",
            });
        }
    } catch (error) {
        console.error("Token revocation check failed:", error.message);

        return res.status(503).json({
            success: false,
            message: "Authentication service unavailable",
        });
    }

    const isLogoutRequest =
        req.method === "POST" &&
        req.originalUrl.split("?")[0].endsWith("/auth/logout");
    if (isLogoutRequest) {
        req.user = { id: userId };
        req.authToken = token;
        req.tokenExpiresAt = decoded.exp;
        return next();
    }

    let user;
    try {
        user = await User.findByPk(userId, {
            attributes: ["id", "roleId", "isActive"],
            include: [
                {
                    model: Role,
                    as: "role",
                    attributes: ["id", "name", "isActive"],
                },
            ],
        });
    } catch (error) {
        console.error("Authentication user lookup failed:", error.message);
        return res.status(503).json({
            success: false,
            message: "Authentication service unavailable",
        });
    }

    if (!user) {
        return res.status(401).json({
            success: false,
            message: "User account is unavailable",
        });
    }

    if (!user.isActive || !user.role || !user.role.isActive) {
        return res.status(401).json({
            success: false,
            message: !user.isActive
                ? "User account is unavailable"
                : "User role is unavailable",
        });
    }

    req.user = {
        id: user?.id || userId,
        roleId: user?.role?.id || user?.roleId || null,
        role: user?.role?.name || null,
        isActive: user?.isActive ?? false,
        roleIsActive: user?.role?.isActive ?? false,
    };
    req.authToken = token;
    req.tokenExpiresAt = decoded.exp;

    return next();
};

module.exports = authenticate;