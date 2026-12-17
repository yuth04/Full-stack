const COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "access_token";

const setAuthCookie = (res, token, rememberMe = false) => {
    const isProd = process.env.NODE_ENV === "production";
    const maxAge = rememberMe
        ? 7 * 24 * 60 * 60 * 1000 // 7 days
        : 24 * 60 * 60 * 1000;    // 1 day

    res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: isProd, 
        sameSite: isProd ? "none" : "lax", 
        path: "/",
        maxAge,
    });
};

const clearAuthCookie = (res) => {
    const isProd = process.env.NODE_ENV === "production";

    res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        path: "/",
    });
};