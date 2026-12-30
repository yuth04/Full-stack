"use strict";

const {
    VALID_SEVERITIES,
} = require("../constants/developerTools.constants");

class QueryValidationError extends Error {}

const getOptionalString = (value, name) => {
    if (value === undefined) return "";

    if (typeof value !== "string") {
        throw new QueryValidationError(
            `${name} must be a single string.`,
        );
    }

    return value.trim();
};

const parsePositiveInteger = (value, fallback, max, name) => {
    if (value === undefined) return fallback;

    if (
        typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value) ||
        !Number.isSafeInteger(Number(value)) ||
        Number(value) > max
    ) {
        throw new QueryValidationError(`${name} is invalid.`);
    }

    return Number(value);
};

const parseDateBound = (value, name, endOfDay = false) => {
    if (value === undefined) return undefined;

    if (typeof value !== "string" || value.length > 40) {
        throw new QueryValidationError(`${name} is invalid.`);
    }

    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);

    const dateValue = isDateOnly
        ? `${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`
        : value;

    const timestamp = Date.parse(dateValue);

    if (
        !Number.isFinite(timestamp) ||
        (isDateOnly &&
            new Date(timestamp).toISOString().slice(0, 10) !== value)
    ) {
        throw new QueryValidationError(`${name} is invalid.`);
    }

    return timestamp;
};

const parseFilters = (query) => {
    const search = getOptionalString(query.search, "search");

    if (search.length > 100) {
        throw new QueryValidationError(
            "search must be 100 characters or fewer.",
        );
    }

    const severity = getOptionalString(query.severity, "severity");

    if (severity && !VALID_SEVERITIES.has(severity)) {
        throw new QueryValidationError("severity is invalid.");
    }

    const from = parseDateBound(query.from, "from");
    const to = parseDateBound(query.to, "to", true);

    if (
        from !== undefined &&
        to !== undefined &&
        from > to
    ) {
        throw new QueryValidationError(
            "from must be earlier than to.",
        );
    }

    return {
        search,
        severity: severity || undefined,
        from,
        to,
        page: parsePositiveInteger(query.page, 1, 100000, "page"),
        limit: parsePositiveInteger(query.limit, 25, 100, "limit"),
    };
};

module.exports = {
    QueryValidationError,
    parseFilters,
};