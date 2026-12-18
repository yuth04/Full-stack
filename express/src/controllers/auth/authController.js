"use strict";

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, Role } = require("../../../models");
const { revokeToken } = require("../../services/auth/tokenRevocation");
const { getRolePermissions } = require("../../services/auth/permissionService");
const {
    AuthServiceError,
    sendRegisterOtp: sendRegisterOtpService,
    verifyRegisterOtp: verifyRegisterOtpService,
} = require("../../services/auth/registerOtpService");
const {
    recordFailedLogin,
    clearFailedLogins,
} = require("../../middleware/loginRateLimiter");
const { OAuth2Client } = require("google-auth-library");
const generateToken = (user) => {
    return jwt.sign(
        {
            sub: String(user.id),
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
            algorithm: "HS256",
        },
    );
};
const COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "access_token";

const setAuthCookie = (res, token, rememberMe = false) => {
    const isProd = process.env.NODE_ENV === "production";
    const maxAge = rememberMe
        ? 7 * 24 * 60 * 60 * 1000 // 7 days
        : 24 * 60 * 60 * 1000;    // 1 day

    res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        path: "/",
        maxAge,
    });
};

const clearAuthCookie = (res) => {
    const isProd = process.env.NODE_ENV === "production";

    res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        path: "/",
    });
};
const safeUser = (user) => {
    const data = user.toJSON();
    delete data.password;
    return data;
};

// Register

const register = async (req, res) => {
    try {
        const result = await sendRegisterOtpService(req.body);

        return res.status(200).json({
            success: true,
            message: "Verification code sent to your email.",
            data: result,
        });
    } catch (error) {
        if (error instanceof AuthServiceError) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
            });
        }

        console.error("[AUTH] Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};

// Login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email?.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.unscoped().findOne({
            where: { email: normalizedEmail },
            include: [
                {
                    model: Role,
                    as: "role",
                    attributes: ["id", "name", "description", "isActive"],
                },
            ],
        });

        if (!user) {
            await recordFailedLogin(normalizedEmail);
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const passwordValid = await bcrypt.compare(password, user.password);

        if (!passwordValid) {
            await recordFailedLogin(normalizedEmail);
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive",
            });
        }

        if (!user.role || !user.role.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your role is inactive or unavailable",
            });
        }

        const rolePermissions = await getRolePermissions(user.role.id);
        if (!rolePermissions || !rolePermissions.role.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your role is inactive or unavailable",
            });
        }

        await clearFailedLogins(normalizedEmail);

        user.lastLoginAt = new Date();
        await user.save();

        const token = generateToken(user);
        setAuthCookie(res, token, Boolean(req.body?.rememberMe));
        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                token,
                user: {
                    ...safeUser(user),
                    permissions: rolePermissions.permissions,
                },
            },
        });
    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// GET CURRENT USER
const getMe = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                message: "Unauthenticated",
            });
        }

        const user = await User.findByPk(req.user.id, {
            include: [
                {
                    model: Role,
                    as: "role",
                    attributes: ["id", "name", "description", "isActive"],
                },
            ],
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive",
            });
        }

        if (!user.role || !user.role.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your role is inactive or unavailable",
            });
        }

        const rolePermissions = await getRolePermissions(user.role.id);
        if (!rolePermissions || !rolePermissions.role.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your role is inactive or unavailable",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Current user retrieved successfully",
            data: {
                user: {
                    ...safeUser(user),
                    permissions: rolePermissions.permissions,
                },
            },
        });
    } catch (error) {
        console.error("Get current user error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// LOGOUT
const logout = async (req, res) => {
    try {
        await revokeToken(req.authToken, req.tokenExpiresAt);
        clearAuthCookie(res);
        return res.status(200).json({
            success: true,
            message: "Logout successful",
        });
    } catch (error) {
        console.error("Token revocation error:", error);

        return res.status(503).json({
            success: false,
            message: "Unable to revoke session. Please try again.",
        });
    }
};

// Send OTP
const sendRegisterOtp = async (req, res) => {
    try {
        const result = await sendRegisterOtpService(req.body);
        return res.status(200).json({
            success: true,
            message: "Verification code sent to your email.",
            data: result,
        });
    } catch (error) {
        if (error instanceof AuthServiceError) {
            return res
                .status(error.statusCode)
                .json({ success: false, message: error.message });
        }
        console.error("Send register OTP error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Internal server error" });
    }
};

// Verify OTP and create account
const verifyRegisterOtp = async (req, res) => {
    try {
        const { userModel, roleId } = await verifyRegisterOtpService(req.body);
        const rolePermissions = await getRolePermissions(roleId);
        const token = generateToken(userModel);
        setAuthCookie(res, token, false);
        return res.status(201).json({
            success: true,
            message: "Account verified and registered successfully",
            data: {
                token,
                user: {
                    ...safeUser(userModel),
                    permissions: rolePermissions?.permissions ?? [],
                },
            },
        });
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res
                .status(409)
                .json({ success: false, message: "Email is already registered." });
        }
        if (error instanceof AuthServiceError) {
            return res
                .status(error.statusCode)
                .json({ success: false, message: error.message });
        }
        console.error("Verify register OTP error:", error);
        return res
            .status(500)
            .json({ success: false, message: "Internal server error" });
    }
};
// OAuth 2.0
const googleLogin = async (req, res) => {
    try {
        const googleClient = new OAuth2Client(
            process.env.GOOGLE_CLIENT_ID
        );
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                success: false,
                message: "Google credential is required",
            });
        }

        if (!process.env.GOOGLE_CLIENT_ID) {
            return res.status(500).json({
                success: false,
                message: "Google authentication is not configured",
            });
        }

        // 1. Verify Google ID token
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();

        if (
            !payload?.sub ||
            !payload.email ||
            payload.email_verified !== true
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or unverified Google account",
            });
        }

        const googleId = payload.sub;
        const normalizedEmail = payload.email.trim().toLowerCase();

        // 2. Find account by Google ID first
        let user = await User.unscoped().findOne({
            where: { googleId },
        });

        // 3. If not found, find existing account by email
        if (!user) {
            user = await User.unscoped().findOne({
                where: { email: normalizedEmail },
            });

            if (user) {
                // Do not link an account already linked to another Google ID
                if (user.googleId && user.googleId !== googleId) {
                    return res.status(409).json({
                        success: false,
                        message: "This account is linked to another Google account",
                    });
                }

                // Link Google to the existing verified-email account
                user.googleId = googleId;
                await user.save();
            } else {
                // 4. Create new customer account
                const customerRole = await Role.findOne({
                    where: { name: "customer" },
                });

                if (!customerRole || !customerRole.isActive) {
                    return res.status(403).json({
                        success: false,
                        message: "Customer role is unavailable",
                    });
                }

                user = await User.create({
                    firstName: payload.given_name || "",
                    lastName: payload.family_name || "",
                    email: normalizedEmail,
                    googleId,
                    roleId: customerRole.id,
                    isActive: true,
                });
            }
        }

        // 5. Check account status
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive",
            });
        }

        // 6. Load role
        await user.reload({
            include: [
                {
                    model: Role,
                    as: "role",
                    attributes: ["id", "name", "description", "isActive"],
                },
            ],
        });

        if (!user.role || !user.role.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your role is inactive or unavailable",
            });
        }

        // 7. Load role permissions
        const rolePermissions = await getRolePermissions(user.role.id);

        if (!rolePermissions || !rolePermissions.role.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your role is inactive or unavailable",
            });
        }

        // 8. Update last login
        user.lastLoginAt = new Date();
        await user.save();

        // 9. Generate your existing authentication token
        const token = generateToken(user);

        // Google login uses the same cookie mechanism
        setAuthCookie(res, token, Boolean(req.body?.rememberMe));

        return res.status(200).json({
            success: true,
            message: "Google login successful",
            data: {
                token,
                user: {
                    ...safeUser(user),
                    permissions: rolePermissions.permissions,
                },
            },
        });

    } catch (error) {
        console.error("Google login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
module.exports = {
    sendRegisterOtp,
    verifyRegisterOtp,
    register,
    login,
    getMe,
    logout,
    googleLogin
};