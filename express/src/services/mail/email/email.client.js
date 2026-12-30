"use strict";

const {
    brevoApiKey,
    fromAddress,
    fromName,
    getBrevoConfigError,
} = require("./email.config");

const BREVO_API_URL = "https://api.brevo.com/v3";

const verifyMailer = async () => {
    const configError = getBrevoConfigError();

    if (configError) {
        console.error(`[MAIL] Brevo config invalid: ${configError}`);
        return false;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    try {
        const res = await fetch(`${BREVO_API_URL}/account`, {
            method: "GET",
            headers: {
                accept: "application/json",
                "api-key": brevoApiKey,
            },
            signal: controller.signal,
        });

        if (!res.ok) {
            const body = await res.text();
            throw new Error(`HTTP ${res.status}: ${body}`);
        }

        console.log("[MAIL] Brevo API connection verified successfully.");

        return true;
    } catch (error) {
        console.error("[MAIL] Brevo API verification failed:", error.message);
        return false;
    } finally {
        clearTimeout(timeout);
    }
};

const sendEmail = async ({
    to,
    name,
    subject,
    textContent,
    htmlContent,
}) => {
    const configError = getBrevoConfigError();

    if (configError) {
        console.error(`[MAIL] Brevo config invalid: ${configError}`);
        throw new Error("Failed to send email.");
    }

    if (!to || !subject || !htmlContent) {
        throw new Error("Recipient, subject, and HTML content are required.");
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);

    try {
        const res = await fetch(`${BREVO_API_URL}/smtp/email`, {
            method: "POST",
            headers: {
                accept: "application/json",
                "content-type": "application/json",
                "api-key": brevoApiKey,
            },
            body: JSON.stringify({
                sender: {
                    name: fromName,
                    email: fromAddress,
                },
                to: [{
                    email: to,
                    ...(name ? { name } : {}),
                }],
                subject,
                textContent,
                htmlContent,
            }),
            signal: controller.signal,
        });

        if (!res.ok) {
            const errBody = await res.text();
            throw new Error(`HTTP ${res.status}: ${errBody}`);
        }

        const data = await res.json();
        const messageId = data.messageId || "brevo-sent";

        console.log(`[MAIL] Email sent successfully: ${messageId}`);

        return {
            success: true,
            messageId,
        };
    } catch (error) {
        console.error("[MAIL] Failed to send email:", error.message);
        throw new Error("Failed to send email.");
    } finally {
        clearTimeout(timeout);
    }
};

module.exports = {
    verifyMailer,
    sendEmail,
};