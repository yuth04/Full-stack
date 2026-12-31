"use strict";

const {AuthServiceError} = require("../../../error/AuthServiceError")

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateEmail = (raw) => {
    if (typeof raw !== "string" || !raw.trim()) {
        throw new AuthServiceError(400, "Email is required.");
    }
    const email = raw.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(email) || email.length > 255) {
        throw new AuthServiceError(400, "Invalid email address.");
    }
    return email;
};

const validateLogin = (body = {}) => {
    const email = validateEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";
    if (!password) {
        throw new AuthServiceError(400, "Password is required.");
    }
    const rememberMe = body.rememberMe === true || body.rememberMe === "true";
    return { email, password, rememberMe };
};

module.exports = { validateEmail, validateLogin };