
"use strict";

const createError = (message) => {
    return Object.assign(new Error(message), {
        statusCode: 400,
    });
};

const getPositiveInteger = (value, label, defaultValue) => {
    if (value === undefined && defaultValue !== undefined) {
        return defaultValue;
    }

    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        throw createError(`${label} must be a positive integer.`);
    }

    return parsed;
};

const validateCatalogQuery = (query) => {
    const locationId = query.locationId === "none"
        ? null
        : getPositiveInteger(query.locationId, "Location ID");

    const categoryId = query.categoryId === undefined
        ? null
        : getPositiveInteger(query.categoryId, "Category ID");

    const page = getPositiveInteger(query.page, "Page", 1);

    const limit = Math.min(
        getPositiveInteger(query.limit, "Limit", 24),
        100
    );

    const search = String(query.search || "").trim();

    if (search.length > 100) {
        throw createError(
            "Search text must be 100 characters or fewer."
        );
    }

    return {
        warehouseId: getPositiveInteger(
            query.warehouseId,
            "Warehouse ID"
        ),
        locationId,
        categoryId,
        search,
        page,
        limit,
    };
};

module.exports = {
    getPositiveInteger,
    validateCatalogQuery,
};
