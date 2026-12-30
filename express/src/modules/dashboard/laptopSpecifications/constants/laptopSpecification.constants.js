"use strict";

const MAX_DATABASE_ID = 2_147_483_647;

const LAPTOP_SPEC_MESSAGES = {
    LIST_SUCCESS: "Laptop specifications fetched successfully.",
    LIST_CACHE_SUCCESS: "Laptop specifications fetched successfully (cache).",
    GET_SUCCESS: "Laptop specification fetched successfully.",
    NOT_FOUND: "Laptop specification not found.",
    INVALID_ID: "Invalid specification ID.",
    INVALID_PRODUCT_ID: "Invalid product ID.",
    PRODUCT_NOT_FOUND: "Product not found.",
    CREATE_SUCCESS: "Laptop specification created successfully.",
    UPDATE_SUCCESS: "Laptop specification updated successfully.",
    DELETE_SUCCESS: "Laptop specification deleted successfully.",
    FAILED_LIST: "Failed to fetch laptop specifications.",
    FAILED_GET: "Failed to fetch laptop specification.",
    FAILED_CREATE: "Failed to create laptop specification.",
    FAILED_UPDATE: "Failed to update laptop specification.",
    FAILED_DELETE: "Failed to delete laptop specification.",
};

const LAPTOP_SPEC_CACHE_KEY = "laptopSpecifications.all";
const LAPTOP_SPEC_CACHE_TTL = 60;

const LAPTOP_SPEC_FIELDS = [
    "processor",
    "generation",
    "ram",
    "storage",
    "gpu",
    "display_size",
    "resolution",
    "refresh_rate",
    "battery",
    "operating_system",
    "weight",
];

module.exports = {
    MAX_DATABASE_ID,
    LAPTOP_SPEC_MESSAGES,
    LAPTOP_SPEC_CACHE_KEY,
    LAPTOP_SPEC_CACHE_TTL,
    LAPTOP_SPEC_FIELDS,
};