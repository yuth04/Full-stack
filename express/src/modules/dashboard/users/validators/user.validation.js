"use strict";

const {
    DEFAULT_PAGE,
    DEFAULT_LIMIT,
    MAX_LIMIT,
    USER_SORT_FIELDS,
} = require("../constants/user.constants");

class ValidationError extends Error {
    constructor(message, field) {
        super(message);
        this.name = "ValidationError";
        this.field = field;
        this.statusCode = 400;
    }
}

const parsePagination = (query) => {
    const page = query.page === undefined
        ? DEFAULT_PAGE
        : Number(query.page);

    const limit = query.limit === undefined
        ? DEFAULT_LIMIT
        : Number(query.limit);

    if (!Number.isSafeInteger(page) || page < 1) {
        throw new ValidationError("Invalid page.", "page");
    }

    if (
        !Number.isSafeInteger(limit) ||
        limit < 1 ||
        limit > MAX_LIMIT
    ) {
        throw new ValidationError(
            `Limit must be between 1 and ${MAX_LIMIT}.`,
            "limit",
        );
    }

    return { page, limit };
};

const parseUserFilters = (query) => {
    const { page, limit } = parsePagination(query);

    const search = query.search === undefined
        ? ""
        : query.search;

    if (typeof search !== "string" || search.length > 100) {
        throw new ValidationError(
            "Search must be a string of 100 characters or fewer.",
            "search",
        );
    }

    let isActive;

    if (query.isActive !== undefined) {
        if (!["true", "false"].includes(query.isActive)) {
            throw new ValidationError(
                "isActive must be true or false.",
                "isActive",
            );
        }

        isActive = query.isActive === "true";
    }

    let roleId;

    if (query.roleId !== undefined) {
        if (
            typeof query.roleId !== "string" ||
            !/^[1-9]\d*$/.test(query.roleId) ||
            !Number.isSafeInteger(Number(query.roleId))
        ) {
            throw new ValidationError("Invalid roleId.", "roleId");
        }

        roleId = Number(query.roleId);
    }

    const sortBy = query.sortBy || "createdAt";
    const sortOrder = (query.sortOrder || "DESC").toUpperCase();

    if (!USER_SORT_FIELDS.includes(sortBy)) {
        throw new ValidationError("Invalid sort field.", "sortBy");
    }

    if (!["ASC", "DESC"].includes(sortOrder)) {
        throw new ValidationError(
            "sortOrder must be ASC or DESC.",
            "sortOrder",
        );
    }

    return {
        page,
        limit,
        search: search.trim(),
        isActive,
        roleId,
        sortBy,
        sortOrder,
    };
};

const validateUserUpdate = (body) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new ValidationError("Invalid request body.");
    }

    const allowedFields = [
        "firstName",
        "lastName",
        "phone",
        "isActive",
    ];

    const keys = Object.keys(body);

    if (!keys.length) {
        throw new ValidationError("At least one field is required.");
    }

    const invalidFields = keys.filter(
        (key) => !allowedFields.includes(key),
    );

    if (invalidFields.length) {
        throw new ValidationError(
            `Unsupported fields: ${invalidFields.join(", ")}.`,
        );
    }

    const data = {};

    for (const field of ["firstName", "lastName"]) {
        if (body[field] !== undefined) {
            if (
                typeof body[field] !== "string" ||
                !body[field].trim()
            ) {
                throw new ValidationError(
                    `${field} is required and must be a string.`,
                    field,
                );
            }

            data[field] = body[field].trim();
        }
    }

    if (body.phone !== undefined) {
        if (
            body.phone !== null &&
            (typeof body.phone !== "string" ||
                body.phone.trim().length > 32)
        ) {
            throw new ValidationError(
                "Phone must be a string of 32 characters or fewer.",
                "phone",
            );
        }

        data.phone = body.phone === null
            ? null
            : body.phone.trim() || null;
    }

    if (body.isActive !== undefined) {
        if (typeof body.isActive !== "boolean") {
            throw new ValidationError(
                "isActive must be a boolean.",
                "isActive",
            );
        }

        data.isActive = body.isActive;
    }

    return data;
};

const parseId = (value) => {
    if (
        typeof value !== "string" ||
        !/^[1-9]\d*$/.test(value) ||
        !Number.isSafeInteger(Number(value))
    ) {
        throw new ValidationError("Invalid user ID.", "id");
    }

    return Number(value);
};

module.exports = {
    ValidationError,
    parseUserFilters,
    validateUserUpdate,
    parseId,
};