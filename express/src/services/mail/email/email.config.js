"use strict";

const appName = process.env.APP_NAME || "Technova";
const brevoApiKey = process.env.BREVO_API_KEY;

const fromAddress =
    process.env.MAIL_FROM_ADDRESS || process.env.MAIL_USERNAME;

const fromName =
    process.env.MAIL_FROM_NAME &&
    process.env.MAIL_FROM_NAME !== "${APP_NAME}"
        ? process.env.MAIL_FROM_NAME
        : appName;

const getBrevoConfigError = () => {
    if (!brevoApiKey) return "BREVO_API_KEY is missing.";
    if (!fromAddress) return "MAIL_FROM_ADDRESS is missing.";

    return null;
};

module.exports = {
    appName,
    brevoApiKey,
    fromAddress,
    fromName,
    getBrevoConfigError,
};