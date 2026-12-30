"use strict";

const { sendEmail } = require("../email.client");
const { buildOtpTemplate } = require("../templates/otp.template");

const sendOtpEmail = async ({
    to,
    firstName,
    otp,
    expiresMinutes = 10,
}) => {
    if (!to || !otp) {
        throw new Error("Recipient email and OTP are required.");
    }

    if (!/^\d{6}$/.test(String(otp))) {
        throw new Error("OTP must be exactly 6 digits.");
    }

    const template = buildOtpTemplate({
        firstName,
        otp,
        expiresMinutes,
    });

    return sendEmail({
        to,
        name: firstName,
        ...template,
    });
};

module.exports = {
    sendOtpEmail,
};