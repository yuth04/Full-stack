class AuthServiceError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.name = "AuthServiceError";
        this.statusCode = statusCode;
    }
}

module.exports = { AuthServiceError };