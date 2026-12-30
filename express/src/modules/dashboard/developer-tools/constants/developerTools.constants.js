"use strict";

const VALID_SEVERITIES = new Set([
    "info",
    "warning",
    "error",
    "critical",
]);

const MAX_RETAINED_EVENTS = 500;

const CACHE_NAMESPACES = [
    { name: "products", pattern: "products:*" },
    { name: "categories", pattern: "categories:*" },
    { name: "brands", pattern: "brands:*" },
    { name: "legacy brands", pattern: "brands.all" },

    // Support both existing naming conventions.
    { name: "product variants", pattern: "product_variants:*" },
    { name: "legacy product variants", pattern: "productVariants:*" },

    { name: "staff", pattern: "staffs:*" },
    {
        name: "laptop specifications",
        pattern: "laptopSpecifications.all",
    },
];

module.exports = {
    VALID_SEVERITIES,
    MAX_RETAINED_EVENTS,
    CACHE_NAMESPACES,
};