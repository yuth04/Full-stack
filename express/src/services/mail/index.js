"use strict";

const { verifyMailer } = require("./email/email.client");
const { sendOtpEmail } = require("./services/opt-email.service");
const {  sendPasswordResetOtpEmail} = require("./services/password-reset.service");
module.exports = {
    verifyMailer,
    sendOtpEmail,
    sendPasswordResetOtpEmail,
};