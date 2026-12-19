"use strict";

const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { fn, col, where: sqlWhere } = require("sequelize");
const { User, Role } = require("../../../models");
const { redis, connectRedis } = require("../../../config/redis");
const { sendOtpEmail } = require("../mail/otpMailer");

const DEFAULT_ROLE = "customer";
const OTP_TTL_SECONDS = 600; // 10 minutes
const MAX_OTP_ATTEMPTS = 5;

const getOtpRedisKey = (email) => `technova:register:otp:${email}`;

const generateSixDigitOtp = () => crypto.randomInt(100000, 1000000).toString();

const hashOtp = (otp) => crypto.createHash("sha256").update(otp).digest("hex");

class AuthServiceError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.name = "AuthServiceError";
        this.statusCode = statusCode;
    }
}

const validateRegistrationInput = ({
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
}) => {
    if (
        !firstName?.trim() ||
        !lastName?.trim() ||
        !email?.trim() ||
        !password ||
        !confirmPassword
    ) {
        throw new AuthServiceError(400, "All fields are required.");
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new AuthServiceError(400, "Invalid email address");
    }

    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
        throw new AuthServiceError(
            400,
            "Password must be at least 8 characters and no more than 72 bytes",
        );
    }

    if (password !== confirmPassword) {
        throw new AuthServiceError(400, "Passwords do not match.");
    }

    return normalizedEmail;
};

const getActiveDefaultRole = async (roleId = null) => {
    const where = roleId
        ? { id: roleId, name: DEFAULT_ROLE, isActive: true }
        : { name: DEFAULT_ROLE, isActive: true };

    const defaultRole = await Role.findOne({ where });
    if (!defaultRole) {
        throw new AuthServiceError(
            500,
            "Default customer role is not configured",
        );
    }

    return defaultRole;
};

const ensureEmailNotRegistered = async (normalizedEmail) => {
    const existingUser = await User.unscoped().findOne({
        where: sqlWhere(fn("LOWER", col("email")), normalizedEmail),
        attributes: ["id", "email"],
    });

    // console.log("[REGISTER CHECK]", { normalizedEmail, found: existingUser?.id ?? null });

    if (existingUser) {
        throw new AuthServiceError(409, "Email is already registered.");
    }
};

const sendRegisterOtp = async ({
    firstName,
    lastName,
    email,
    password,
    confirmPassword,
}) => {
    const normalizedEmail = validateRegistrationInput({
        firstName,
        lastName,
        email,
        password,
        confirmPassword,
    });

    await ensureEmailNotRegistered(normalizedEmail);
    const defaultRole = await getActiveDefaultRole();
    await connectRedis();

    const otp = generateSixDigitOtp();
    const passwordHash = await bcrypt.hash(password, 10);
    const cleanFirstName = firstName.trim();
    const cleanLastName = lastName.trim();

    const pendingPayload = JSON.stringify({
        firstName: cleanFirstName,
        lastName: cleanLastName,
        email: normalizedEmail,
        passwordHash,
        roleId: defaultRole.id,
        otpHash: hashOtp(otp),
        attempts: 0,
    });

    const redisKey = getOtpRedisKey(normalizedEmail);
    await redis.set(redisKey, pendingPayload, { EX: OTP_TTL_SECONDS });

    try {
        await sendOtpEmail({
            to: normalizedEmail,
            firstName: cleanFirstName,
            otp,
            expiresMinutes: OTP_TTL_SECONDS / 60,
        });
    } catch (error) {
        await redis.del(redisKey).catch(() => { });
        throw error;
    }

    return {
        email: normalizedEmail,
        expiresIn: OTP_TTL_SECONDS,
    };
};

const verifyRegisterOtp = async ({ email, otp }) => {
    const normalizedEmail = email?.trim().toLowerCase();
    const cleanOtp = String(otp ?? "").trim();

    if (!normalizedEmail || !/^\d{6}$/.test(cleanOtp)) {
        throw new AuthServiceError(
            400,
            "Valid email and 6-digit OTP are required.",
        );
    }

    await connectRedis();

    const redisKey = getOtpRedisKey(normalizedEmail);
    const rawPending = await redis.get(redisKey);

    if (!rawPending) {
        throw new AuthServiceError(
            400,
            "Verification code has expired or does not exist.",
        );
    }

    const pending = JSON.parse(rawPending);

    if (pending.attempts >= MAX_OTP_ATTEMPTS) {
        await redis.del(redisKey);
        throw new AuthServiceError(
            429,
            "Too many invalid attempts. Please request a new code.",
        );
    }

    const incomingHash = hashOtp(cleanOtp);
    const isValidOtp = crypto.timingSafeEqual(
        Buffer.from(pending.otpHash, "hex"),
        Buffer.from(incomingHash, "hex"),
    );

    if (!isValidOtp) {
        pending.attempts += 1;
        const ttl = await redis.ttl(redisKey);
        const remainingTtl = ttl > 0 ? ttl : OTP_TTL_SECONDS;
        await redis.set(redisKey, JSON.stringify(pending), { EX: remainingTtl });

        throw new AuthServiceError(400, "Invalid verification code.");
    }

    await ensureEmailNotRegistered(normalizedEmail);
    const defaultRole = await getActiveDefaultRole(pending.roleId);

    const createdUser = await User.create(
        {
            firstName: pending.firstName,
            lastName: pending.lastName,
            email: pending.email,
            password: pending.passwordHash,
            isActive: true,
            lastLoginAt: new Date(),
            roleId: defaultRole.id,
        },
        { hooks: false },
    );

    await redis.del(redisKey);

    const userWithRole = await User.findByPk(createdUser.id, {
        include: [
            {
                model: Role,
                as: "role",
                attributes: ["id", "name", "description", "isActive"],
            },
        ],
    });

    return {
        userModel: userWithRole || createdUser,
        roleId: defaultRole.id,
    };
};

module.exports = {
    AuthServiceError,
    sendRegisterOtp,
    verifyRegisterOtp,
};