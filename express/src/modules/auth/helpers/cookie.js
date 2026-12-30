const setAuthCookies = (res, tokens, rememberMe = false) => {
    const accessOpts = { ...baseCookieOptions };
    if (rememberMe) {
        accessOpts.maxAge = tokens.accessTokenExpiresIn * 1000;
    }

    res.cookie(COOKIE_NAME, tokens.accessToken, accessOpts);
    res.cookie(REFRESH_COOKIE_NAME, tokens.refreshToken, {
        ...refreshCookieOptions,
        maxAge: tokens.refreshTokenExpiresIn * 1000,
    });
};

const clearAuthCookies = (res) => {
    res.clearCookie(COOKIE_NAME, baseCookieOptions);
    res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieOptions);
};

const safeUser = (user) => {
    const data = typeof user.toJSON === "function" ? user.toJSON() : { ...user };
    delete data.password;
    return data;
};
