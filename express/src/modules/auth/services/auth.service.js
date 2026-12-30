"use strict";

const bcrypt = require("bcryptjs");
const { sequelize, Session, SessionEvent } = require("../../../../models");
const authRepository = require("../repositories/auth.repostiory");
const { createTokenPair, rotateRefreshToken, revokeRefreshToken } = require("./token.service");
const { getRolePermissions } = require("../../../services/permission.service");
const { validateLogin } = require("../validators/auth.validation");

const DUMMY_HASH = "$2a$10$CwTycUXWue0Thq9StjUM0uJ8bY0mBq0h/1y2z3x4v5w6x7y8z9a0K";

class AuthServiceError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.name = "AuthServiceError";
        this.statusCode = statusCode;
    }
}

const assertActiveRole = async (user) => {
    if (!user.role || !user.role.isActive) {
        throw new AuthServiceError(403, "Your role is inactive or unavailable");
    }
    const rp = await getRolePermissions(user.role.id);
    if (!rp?.role?.isActive) {
        throw new AuthServiceError(403, "Your role is inactive or unavailable");
    }
    return rp.permissions ?? [];
};

const login = async (body, meta = {}) => {
    const { email, password, rememberMe } = validateLogin(body);

    const user = await authRepository.findUserByEmailWithRole(email);
    if (!user) {
        await bcrypt.compare(password, DUMMY_HASH);
        throw new AuthServiceError(401, "Invalid email or password");
    }

    const passwordValid = await bcrypt.compare(password, user.password);
    if (!passwordValid) {
        throw new AuthServiceError(401, "Invalid email or password");
    }

    if (!user.isActive) {
        throw new AuthServiceError(403, "Your account is inactive");
    }

    const permissions = await assertActiveRole(user);
    const tokens = await createTokenPair(user);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + tokens.refreshTokenExpiresIn * 1000);

    const session = await sequelize.transaction(async (t) => {
        user.lastLoginAt = now;
        await user.save({ transaction: t });

        const createdSession = await Session.create(
            {
                userId: user.id,
                refreshTokenJtiHash: tokens.refreshTokenJtiHash,
                status: "active",
                lastActiveAt: now,
                expiresAt,
                revokedAt: null,
            },
            { transaction: t }
        );

        await SessionEvent.create(
            {
                sessionId: createdSession.id,
                userId: user.id,
                eventType: "login",
                ipAddress: meta.ipAddress ?? null,
                userAgent: meta.userAgent ?? null,
                metadata: { method: "password", rememberMe: Boolean(rememberMe) },
            },
            { transaction: t }
        );

        return createdSession;
    });

    return { user, permissions, tokens, session, rememberMe: Boolean(rememberMe) };
};

const getMe = async (userId) => {
    const user = await authRepository.findUserByIdWithRole(userId);
    if (!user) throw new AuthServiceError(404, "User not found");
    if (!user.isActive) throw new AuthServiceError(403, "Your account is inactive");
    const permissions = await assertActiveRole(user);
    return { user, permissions };
};

module.exports = {
    AuthServiceError,
    login,
    getMe,
    rotateRefreshToken,
    revokeRefreshToken,
};