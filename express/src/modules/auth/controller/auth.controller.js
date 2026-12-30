"use strict";

const authService = require("../services/auth.service");
const resetPasswordService = require("../services/password-reset.service")
const { revokeRefreshToken } = require("../services/token.service");
const { revokeToken } = require("../services/token-revocation.service");
const {
    COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    baseCookieOptions,
    refreshCookieOptions,
} = require("../constants/auth.constants");


const setAuthCookies = (res, tokens, rememberMe = false) => {
    const accessOpts = { ...baseCookieOptions };
    if (rememberMe) {
        accessOpts.maxAge = tokens.accessTokenExpiresIn * 1000;
    }

    res.cookie(COOKIE_NAME, tokens.accessToken, accessOpts);
    res.cookie(REFRESH_COOKIE_NAME, tokens.refreshToken, {
        ...refreshCookieOptions,
        maxAge: tokens.refreshTokenExpiresIn * 1000,
    });
};

const clearAuthCookies = (res) => {
    res.clearCookie(COOKIE_NAME, baseCookieOptions);
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
};

const safeUser = (user) => {
    return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role
            ? {
                id: user.role.id,
                name: user.role.name,
            }
            : null,
    };
};
const handleError = (res, error, context) => {
    if (error?.name === "AuthServiceError" && typeof error.statusCode === "number") {
        return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    if (error?.name === "TokenError") {
        return res.status(error.statusCode || 401).json({ success: false, message: error.message });
    }
    if (error?.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({ success: false, message: "Email is already registered." });
    }
    console.error(`[AUTH] ${context}:`, error);
    return res.status(500).json({ success: false, message: "Internal server error." });
};

// const login = async (req, res) => {
//     try {
//         const { user, permissions, tokens, rememberMe } = await authService.login(req.body);
//         setAuthCookies(res, tokens, rememberMe);

//         return res.status(200).json({
//             success: true,
//             message: "Login successful",
//             data: {
//                 token: tokens.accessToken,
//                 user: safeUser(user),
//                 permissions,
//             },
//         });
//     } catch (error) {
//         return handleError(res, error, "Login error");
//     }
// };
const login = async (req, res) => {
    try {
        const forwardedFor = req.headers["x-forwarded-for"];
        const ipAddress =
            (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor?.split(",")[0])?.trim() ||
            req.ip ||
            null;

        const { user, permissions, tokens, session, rememberMe } = await authService.login(
            req.body,
            { ipAddress, userAgent: req.get("user-agent") ?? null }
        );

        setAuthCookies(res, tokens, rememberMe);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                token: tokens.accessToken,
                sessionId: session.id,
                user: safeUser(user),
                permissions,
            },
        });
    } catch (error) {
        return handleError(res, error, "Login error");
    }
};
const getMe = async (req, res) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({ success: false, message: "Unauthenticated" });
        }
        const { user, permissions } = await authService.getMe(req.user.id);
        return res.status(200).json({
            success: true,
            message: "Current user retrieved successfully",
            data: { user: { ...safeUser(user), permissions } },
        });
    } catch (error) {
        return handleError(res, error, "Get current user error");
    }
};

const logout = async (req, res) => {
    try {
        if (req.authToken && req.tokenExpiresAt) {
            await revokeToken(req.authToken, req.tokenExpiresAt);
        }
        const refreshCookie = req.cookies?.[REFRESH_COOKIE_NAME];
        if (refreshCookie) {
            await revokeRefreshToken(refreshCookie);
        }
        clearAuthCookies(res);
        return res.status(200).json({ success: true, message: "Logout successful" });
    } catch (error) {
        console.error("Token revocation error:", error);
        return res.status(503).json({ success: false, message: "Unable to revoke session. Please try again." });
    }
};
const forgotPassword = async (req, res) => {
    try {
        const result = await resetPasswordService.forgotPassword(req.body);
        return res.status(200).json({
            success: true,
            message: result.message,
        })
    } catch (error) {
        return handleError(res, error, "Forgot password error");
    }
}
const verifyResetOtp = async (req, res) => {
    try {
        const result = await resetPasswordService.verifyResetOtp(req.body);
        return res.status(200).json({
            success: true,
            message: result.message,
            data: {
                resetToken: result.resetToken,
                expiresIn: result.expiresIn,
            },
        });
    } catch (error) {
        return handleError(res, error, "Verify reset otp error")
    }
}
const resetPassword = async (req, res) => {
    try {
        const result = await resetPasswordService.resetPassword(req.body);
        return res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        return handleError(res, error, "Reset password error");
    }
}
const refresh = async (req, res) => {
    try {
        const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

        if (!refreshToken) {
            clearAuthCookies(res);

            return res.status(401).json({
                success: false,
                message: "Refresh token is required.",
            });
        }

        const { tokens } = await authService.rotateRefreshToken(refreshToken);

        // Replace both cookies with the newly rotated tokens.
        setAuthCookies(res, tokens, true);

        return res.status(200).json({
            success: true,
            message: "Token refreshed successfully.",
            data: {
                token: tokens.accessToken,
            },
        });
    } catch (error) {
        clearAuthCookies(res);
        return handleError(res, error, "Refresh token error");
    }
};
module.exports = { login, getMe, logout, refresh, forgotPassword, verifyResetOtp, resetPassword };