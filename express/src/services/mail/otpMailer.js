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

// Escape dynamic values before inserting them into HTML.
function escapeHtml(value = "") {
    return String(value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[char]);
}

function getBrevoConfigError() {
    if (!brevoApiKey) {
        return "BREVO_API_KEY is missing.";
    }
    if (!fromAddress) {
        return "MAIL_FROM_ADDRESS is missing.";
    }
    return null;
}

// Verify Brevo API configuration
async function verifyMailer() {
    const configError = getBrevoConfigError();
    if (configError) {
        console.error(`[MAIL] Brevo config invalid: ${configError}`);
        return false;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    try {
        const res = await fetch("https://api.brevo.com/v3/account", {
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
}

// Send OTP verification email via Brevo HTTPS API
async function sendOtpEmail({
    to,
    firstName,
    otp,
    expiresMinutes = 10,
}) {
    if (!to || !otp) {
        throw new Error("Recipient email and OTP are required.");
    }

    if (!/^\d{6}$/.test(String(otp))) {
        throw new Error("OTP must be exactly 6 digits.");
    }

    const configError = getBrevoConfigError();
    if (configError) {
        console.error(`[MAIL] Brevo config invalid: ${configError}`);
        throw new Error("Failed to send verification email.");
    }

    const safeFirstName = escapeHtml(firstName || "there");
    const safeAppName = escapeHtml(appName);
    const safeOtp = escapeHtml(otp);
    const safeExpires = Number(expiresMinutes) || 10;

    const text = [
        `Hi ${firstName || "there"},`,
        "",
        `Your ${appName} account verification code is: ${otp}`,
        `This code expires in ${safeExpires} minutes.`,
        "",
        "If you did not request this code, ignore this email.",
    ].join("\n");

    const html = `
        <!DOCTYPE html>
        <html>
        <body style="
            margin: 0;
            padding: 24px;
            background-color: #f9fafb;
            font-family: Arial, sans-serif;
            color: #111827;
        ">
            <div style="
                max-width: 480px;
                margin: 0 auto;
                padding: 32px;
                background: #ffffff;
                border-radius: 16px;
            ">
                <h2 style="
                    margin: 0 0 24px;
                    font-size: 24px;
                    font-weight: 800;
                ">
                    ${safeAppName}<span style="color: #2563eb;">.</span>
                </h2>

                <p style="font-size: 14px; color: #4b5563;">
                    Hi ${safeFirstName},
                </p>

                <p style="font-size: 14px; line-height: 1.6; color: #4b5563;">
                    Enter the following verification code to verify
                    your email address and finish creating your account.
                </p>

                <div style="
                    margin: 24px 0;
                    padding: 20px;
                    border-radius: 12px;
                    background: #f3f4f6;
                    text-align: center;
                    font-size: 32px;
                    font-weight: 700;
                    letter-spacing: 8px;
                    color: #111827;
                ">
                    ${safeOtp}
                </div>

                <p style="
                    margin: 0;
                    font-size: 12px;
                    color: #6b7280;
                ">
                    This code expires in ${safeExpires} minutes.
                </p>

                <p style="
                    margin-top: 20px;
                    font-size: 12px;
                    color: #9ca3af;
                ">
                    If you did not request this code, you can safely
                    ignore this email.
                </p>

                <hr style="
                    margin: 24px 0;
                    border: none;
                    border-top: 1px solid #e5e7eb;
                ">

                <p style="
                    margin: 0;
                    font-size: 11px;
                    text-align: center;
                    color: #9ca3af;
                ">
                    &copy; ${new Date().getFullYear()} ${safeAppName}.
                    All rights reserved.
                </p>
            </div>
        </body>
        </html>
    `;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);

    try {
        const res = await fetch("https://api.brevo.com/v3/smtp/email", {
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
                to: [{ email: to, name: firstName || undefined }],
                subject: `${otp} is your ${appName} verification code`,
                textContent: text,
                htmlContent: html,
            }),
            signal: controller.signal,
        });

        if (!res.ok) {
            const errBody = await res.text();
            throw new Error(`HTTP ${res.status}: ${errBody}`);
        }

        const data = await res.json();
        const messageId = data.messageId || "brevo-sent";

        console.log(`[MAIL] OTP email sent successfully: ${messageId}`);

        return {
            success: true,
            messageId,
        };
    } catch (error) {
        console.error("[MAIL] Failed to send OTP email:", error.message);
        throw new Error("Failed to send verification email.");
    } finally {
        clearTimeout(timeout);
    }
}

module.exports = {
    verifyMailer,
    sendOtpEmail,
};