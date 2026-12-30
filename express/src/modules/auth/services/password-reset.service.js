
"use strict";

const crypto = require("crypto");
const { redis, connectRedis } = require("../../../../config/redis");
const authRepository = require("../repositories/auth.repostiory");
const { sendPasswordResetOtpEmail } = require("../../../services/mail/services/password-reset.service");
const {
    sendPasswordResetSuccessEmail,
} = require("../../../services/mail/templates/password-reset-success.template");
class AuthServiceError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.name = "AuthServiceError";
        this.statusCode = statusCode;
    }
}

const OTP_TTL = 300;
const OTP_COOLDOWN = 60;
const MAX_OTP_ATTEMPTS = 5;
const RESET_TOKEN_TTL = 300;

const normalizeEmail = (email) =>
    String(email || "").trim().toLowerCase();

const hashValue = (value) =>
    crypto
        .createHmac("sha256", process.env.PASSWORD_RESET_SECRET)
        .update(value)
        .digest("hex");

const getKeys = (email) => {
    const emailHash = crypto
        .createHash("sha256")
        .update(email)
        .digest("hex");

    return {
        otp: `auth:password-reset:otp:${emailHash}`,
        cooldown: `auth:password-reset:cooldown:${emailHash}`,
        attempts: `auth:password-reset:attempts:${emailHash}`,
        reset: `auth:password-reset:token:${emailHash}`,
    };
};

// 1. Request password reset OTP
const forgotPassword = async (body) => {
    const email = normalizeEmail(body.email);

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new AuthServiceError(400, "A valid email is required.");
    }

    await connectRedis();

    const user = await authRepository.findUserByEmail(email);

    // Do not reveal whether an account exists.
    if (!user) {
        return {
            message: "If an account exists, a password reset OTP has been sent.",
        };
    }

    const keys = getKeys(email);

    const cooldown = await redis.get(keys.cooldown);

    if (cooldown) {
        throw new AuthServiceError(
            429,
            "Please wait before requesting another OTP."
        );
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpData = {
        userId: user.id,
        otpHash: hashValue(otp),
    };

    await redis.set(keys.otp, JSON.stringify(otpData), {
        EX: OTP_TTL,
    });

    await redis.set(keys.cooldown, "1", {
        EX: OTP_COOLDOWN,
    });

    await redis.del(keys.attempts);
    await redis.del(keys.reset);

    try {
        await sendPasswordResetOtpEmail({
            to: user.email,
            firstName: user.firstName || "User",
            otp,
            expiresMinutes: 5,
        });
    } catch (error) {
        await redis.del(keys.otp);
        await redis.del(keys.cooldown);
        throw error;
    }

    return {
        message: "If an account exists, a password reset OTP has been sent.",
    };
};

// 2. Verify OTP and issue reset token
const verifyResetOtp = async (body) => {
    const email = normalizeEmail(body.email);
    const otp = String(body.otp || "").trim();

    if (!email || !/^[0-9]{6}$/.test(otp)) {
        throw new AuthServiceError(400, "Invalid email or OTP.");
    }

    await connectRedis();

    const keys = getKeys(email);
    const stored = await redis.get(keys.otp);

    if (!stored) {
        throw new AuthServiceError(400, "OTP is invalid or expired.");
    }

    const otpData = JSON.parse(stored);

    const attempts = await redis.incr(keys.attempts);

    if (attempts === 1) {
        await redis.expire(keys.attempts, OTP_TTL);
    }

    if (attempts > MAX_OTP_ATTEMPTS) {
        await redis.del(keys.otp);
        await redis.del(keys.attempts);

        throw new AuthServiceError(
            429,
            "Too many incorrect attempts. Request a new OTP."
        );
    }

    const submittedHash = hashValue(otp);

    if (submittedHash !== otpData.otpHash) {
        throw new AuthServiceError(400, "Invalid email or OTP.");
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    await redis.set(
        keys.reset,
        JSON.stringify({
            userId: otpData.userId,
            tokenHash: hashValue(resetToken),
        }),
        { EX: RESET_TOKEN_TTL }
    );

    await redis.del(keys.otp);
    await redis.del(keys.attempts);

    return {
        message: "OTP verified successfully.",
        resetToken,
        expiresIn: RESET_TOKEN_TTL,
    };
};

// 3. Reset password
const resetPassword = async (body) => {
    const email = normalizeEmail(body.email);
    const resetToken = String(body.resetToken || "").trim();
    const newPassword = String(body.newPassword || "");
    const confirmPassword = String(body.confirmPassword || "");

    if (!email || !resetToken || !newPassword || !confirmPassword) {
        throw new AuthServiceError(400, "All fields are required.");
    }

    if (newPassword.length < 8) {
        throw new AuthServiceError(
            400,
            "Password must be at least 8 characters."
        );
    }

    if (newPassword.length > 72) {
        throw new AuthServiceError(
            400,
            "Password must not exceed 72 characters."
        );
    }

    if (newPassword !== confirmPassword) {
        throw new AuthServiceError(
            400,
            "Password and confirm password do not match."
        );
    }

    await connectRedis();

    const keys = getKeys(email);
    const stored = await redis.get(keys.reset);

    if (!stored) {
        throw new AuthServiceError(
            400,
            "Reset token is invalid or expired."
        );
    }

    const resetData = JSON.parse(stored);
    const submittedHash = hashValue(resetToken);

    if (submittedHash !== resetData.tokenHash) {
        throw new AuthServiceError(
            400,
            "Reset token is invalid or expired."
        );
    }

    const user = await authRepository.findUserById(resetData.userId);

    if (!user || normalizeEmail(user.email) !== email) {
        await redis.del(keys.reset);
        throw new AuthServiceError(400, "Invalid password reset request.");
    }

    await authRepository.updatePassword(user.id, newPassword);
    await redis.del(keys.reset);
    await redis.del(keys.cooldown);
    try {
        await sendPasswordResetSuccessEmail({
            to: user.email,
            firstName: user.firstName,
            resetAt: new Date(),
        });
    } catch (error) {
        console.error(
            "[MAIL] Password reset success email failed:",
            error.message
        );
    }
    return {
        message: "Password has been reset successfully.",
    };

};

module.exports = {
    AuthServiceError,
    forgotPassword,
    verifyResetOtp,
    resetPassword,
};
