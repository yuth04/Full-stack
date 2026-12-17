
"use strict";

const nodemailer = require("nodemailer");

const port = Number(process.env.MAIL_PORT || 587);
const appName = process.env.APP_NAME || "VENDO";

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

// SMTP transporter
const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    requireTLS: process.env.MAIL_ENCRYPTION === "tls" || port === 587,
    auth: {
        user: process.env.MAIL_USERNAME,
        pass: process.env.MAIL_PASSWORD,
    },
    pool: true,
    maxConnections: 3,
    maxMessages: 100,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
});

// Verify SMTP connection
async function verifyMailer() {
    try {
        await transporter.verify();
        console.log("[MAIL] SMTP connection established successfully.");
        return true;
    } catch (error) {
        console.error("[MAIL] SMTP connection failed:", error.message);
        return false;
    }
}

// Send OTP verification email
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

    const safeFirstName = escapeHtml(firstName || "there");
    const safeAppName = escapeHtml(appName);
    const safeOtp = escapeHtml(otp);

    try {
        const info = await transporter.sendMail({
            from: `"${fromName}" <${fromAddress}>`,
            to,
            subject: `${otp} is your ${appName} verification code`,

            text: [
                `Hi ${firstName || "there"},`,
                "",
                `Your ${appName} account verification code is: ${otp}`,
                `This code expires in ${expiresMinutes} minutes.`,
                "",
                "If you did not request this code, ignore this email.",
            ].join("\n"),

            html: `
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
                            This code expires in ${Number(expiresMinutes)} minutes.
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
            `,
        });

        console.log(`[MAIL] OTP email sent successfully: ${info.messageId}`);

        return {
            success: true,
            messageId: info.messageId,
        };
    } catch (error) {
        console.error("[MAIL] Failed to send OTP email:", error.message);
        throw new Error("Failed to send verification email.");
    }
}

module.exports = {
    transporter,
    verifyMailer,
    sendOtpEmail,
};
