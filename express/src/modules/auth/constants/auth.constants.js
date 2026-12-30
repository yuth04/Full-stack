"use strict";

const ACCESS_TOKEN_TTL = Number(process.env.ACCESS_TOKEN_TTL || 15 * 60); 
const REFRESH_TOKEN_TTL = Number(process.env.REFRESH_TOKEN_TTL || 7 * 24 * 60 * 60);

const COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "access_token";
const REFRESH_COOKIE_NAME = process.env.AUTH_REFRESH_COOKIE_NAME || "refresh_token";

const baseCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
};

const refreshCookieOptions = { ...baseCookieOptions, path: "/" };

module.exports = {
    ACCESS_TOKEN_TTL,
    REFRESH_TOKEN_TTL,
    COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    baseCookieOptions,
    refreshCookieOptions,
};