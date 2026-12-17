
"use strict";

const jwt = require("jsonwebtoken");
const { User, Role } = require("../../../models");

const {
    rotateRefreshToken,
    revokeRefreshToken,
} = require("../../services/auth/tokenService");

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/v1/auth",
};

const refreshToken = async (req, res) => {
    try {
        const token = req.cookies?.refreshToken;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Refresh token is required",
            });
        }

        let decoded;

        try {
            decoded = jwt.verify(
                token,
                process.env.JWT_REFRESH_SECRET,
                { algorithms: ["HS256"] }
            );
        } catch {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired refresh token",
            });
        }

        const user = await User.unscoped().findOne({
            where: {
                id: decoded.sub,
                isActive: true,
            },
            attributes: {
                exclude: ["password"],
            },
            include: [
                {
                    model: Role,
                    as: "role",
                    attributes: ["id", "name"],
                },
            ],
        });

        if (!user) {
            await revokeRefreshToken(token);

            res.clearCookie("refreshToken", cookieOptions);

            return res.status(401).json({
                success: false,
                message: "User account is unavailable",
            });
        }

        const tokens = await rotateRefreshToken(token);

        res.cookie(
            "refreshToken",
            tokens.refreshToken,
            {
                ...cookieOptions,
                maxAge: 7 * 24 * 60 * 60 * 1000,
            }
        );

        return res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            data: {
                token: tokens.accessToken,
            },
        });
    } catch (error) {
        console.error("Refresh token error:", error);

        res.clearCookie("refreshToken", cookieOptions);

        return res.status(401).json({
            success: false,
            message: "Unable to refresh session",
        });
    }
};

module.exports = { refreshToken };
