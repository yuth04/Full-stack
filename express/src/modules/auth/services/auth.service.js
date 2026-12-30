"use strict";

const bcrypt = require("bcryptjs");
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

const login = async (body) => {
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

    user.lastLoginAt = new Date();
    await user.save();

    return { user, permissions, tokens, rememberMe: Boolean(rememberMe) };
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