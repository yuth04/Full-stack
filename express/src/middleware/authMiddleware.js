"use strict";

const jwt = require("jsonwebtoken");
const { User, Role } = require("../../models");
const { isTokenRevoked } = require("../modules/auth/services/token-revocation.service");
const { getRolePermissions } = require("../services/permission.service");
const { COOKIE_NAME } = require("../modules/auth/constants/auth.constants");

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || null;
const COOKIE = process.env.AUTH_COOKIE_NAME || COOKIE_NAME || "access_token";

const extractToken = (req) => {
    const cookieToken = req.cookies?.[COOKIE];
    if (typeof cookieToken === "string" && cookieToken.trim()) {
        return cookieToken.trim();
    }

    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
        const bearer = authHeader.slice(7).trim();
        if (bearer) return bearer;
    }

    return null;
};

const authenticate = async (req, res, next) => {
    if (!ACCESS_SECRET) {
        console.error("JWT_ACCESS_SECRET / JWT_SECRET is missing");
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
        decoded = jwt.verify(token, ACCESS_SECRET, { algorithms: ["HS256"] });
    } catch (error) {
        console.error("Authentication error:", error.name, error.message);
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
    }

    // Tolerate both new (sub) and legacy (id) tokens
    const rawSub = decoded.sub ?? decoded.id;
    const userId = Number(rawSub);

    if (
        !/^\d+$/.test(String(rawSub ?? "")) ||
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
            attributes: ["id", "email", "roleId", "isActive"],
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

    let permissions = [];
    try {
        const rolePermissions = await getRolePermissions(user.role.id);
        if (!rolePermissions || !rolePermissions.role?.isActive) {
            return res.status(403).json({
                success: false,
                message: "Role is inactive or unavailable",
            });
        }
        permissions = rolePermissions.permissions ?? [];
    } catch (error) {
        console.error("Permission lookup failed:", error.message);
        return res.status(503).json({
            success: false,
            message: "Authentication service unavailable",
        });
    }

    req.user = {
        id: user.id,
        email: user.email,
        roleId: user.role.id,
        role: user.role.name,
        isActive: user.isActive,
        roleIsActive: user.role.isActive,
    };
    req.permissions = permissions;
    req.authToken = token;
    req.tokenExpiresAt = decoded.exp;

    return next();
};

module.exports = authenticate;