
"use strict";

const { sendEmail } = require("../email/email.client");
const {
    buildPasswordResetTemplate,
} = require("../templates/password-reset.template");

const sendPasswordResetOtpEmail = async ({
    to,
    firstName,
    otp,
    expiresMinutes = 5,
}) => {
    if (!to || !otp) {
        throw new Error("Recipient email and OTP are required.");
    }

    if (!/^\d{6}$/.test(String(otp))) {
        throw new Error("OTP must be exactly 6 digits.");
    }

    const template = buildPasswordResetTemplate({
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
    sendPasswordResetOtpEmail,
};
