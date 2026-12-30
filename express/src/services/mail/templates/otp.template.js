"use strict";

const { appName } = require("../email.config");
const { escapeHtml } = require("../email.utils");

const buildOtpTemplate = ({
    firstName,
    otp,
    expiresMinutes = 10,
}) => {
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

    return {
        subject: `${otp} is your ${appName} verification code`,
        textContent: text,
        htmlContent: html,
    };
};

module.exports = {
    buildOtpTemplate,
};