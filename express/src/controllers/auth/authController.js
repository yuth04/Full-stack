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

const DEFAULT_ROLE = "customer";

const safeUser = (user) => {
    const data = user.toJSON();
    delete data.password;
    return data;
};

// Register
// const register = async (req, res) => {
//     try {
//         const { firstName, lastName, email, password, confirmPassword } = req.body;
//         if (
//             !firstName?.trim() ||
//             !lastName?.trim() ||
//             !email?.trim() ||
//             !password ||
//             !confirmPassword
//         ) {
//             return res
//                 .status(400)
//                 .json({ success: false, message: "All fields are required." });
//         }

//         const normalizedEmail = email.trim().toLowerCase();

//         if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
//             return res
//                 .status(400)
//                 .json({ success: false, message: "Invalid email address" });
//         }

//         if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
//             return res.status(400).json({
//                 success: false,
//                 message:
//                     "Password must be at least 8 characters and no more than 72 bytes",
//             });
//         }

//         if (password !== confirmPassword) {
//             return res
//                 .status(400)
//                 .json({ success: false, message: "Passwords do not match." });
//         }

//         const existingUser = await User.findOne({ where: { email: normalizedEmail } });
//         if (existingUser) {
//             return res
//                 .status(409)
//                 .json({ success: false, message: "Email is already registered." });
//         }

//         const defaultRole = await Role.findOne({
//             where: { name: DEFAULT_ROLE, isActive: true },
//         });
//         if (!defaultRole) {
//             return res.status(500).json({
//                 success: false,
//                 message: "Default customer role is not configured",
//             });
//         }

//         const user = await User.create({
//             firstName: firstName.trim(),
//             lastName: lastName.trim(),
//             email: normalizedEmail,
//             password,
//             isActive: true,
//             roleId: defaultRole.id,
//         });

//         return res.status(201).json({
//             success: true,
//             message: "Account registered successfully",
//             data: { user: safeUser(user) },
//         });
//     } catch (error) {
//         if (error.name === "SequelizeUniqueConstraintError") {
//             return res
//                 .status(409)
//                 .json({ success: false, message: "Email is already registered." });
//         }
//         console.error("Register error:", error);
//         return res
//             .status(500)
//             .json({ success: false, message: "Internal server error" });
//     }
// };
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

module.exports = {
    sendRegisterOtp,
    verifyRegisterOtp,
    register,
    login,
    getMe,
    logout,
};