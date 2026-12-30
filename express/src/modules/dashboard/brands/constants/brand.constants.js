"use strict";

const BRAND_MESSAGES = {
    LIST_SUCCESS: "Brands fetched successfully.",
    LIST_CACHE_SUCCESS: "Brands fetched successfully (cache).",
    GET_SUCCESS: "Brand fetched successfully.",
    NOT_FOUND: "Brand not found.",
    INVALID_ID: "Invalid brand ID.",
    NAME_REQUIRED: "Brand name is required.",
    NAME_TOO_LONG: "Brand name must be 255 characters or fewer.",
    LOGO_INVALID: "Brand logo must be a URL or path.",
    LOGO_TOO_LONG: "Brand logo must be 255 characters or fewer.",
    IS_ACTIVE_INVALID: "isActive must be a boolean.",
    SEARCH_TOO_LONG: "Search must be 100 characters or fewer.",
    NAME_EXISTS: "A brand with this name already exists.",
    SLUG_FAILED: "Unable to generate a unique brand slug.",
    UNIQUE_CONFLICT: "A brand with this name or slug already exists.",
    DELETE_HAS_PRODUCTS: "Cannot delete this brand because products still reference it.",
    FK_CONFLICT: "Brand is referenced by other records and cannot be deleted.",
    CREATE_SUCCESS: "Brand created successfully.",
    UPDATE_SUCCESS: "Brand updated successfully.",
    DELETE_SUCCESS: "Brand deleted successfully.",
    NO_UPDATE_FIELDS: "At least one brand field is required.",
    FAILED_LIST: "Failed to fetch brands.",
    FAILED_GET: "Failed to fetch brand.",
    FAILED_CREATE: "Failed to create brand.",
    FAILED_UPDATE: "Failed to update brand.",
    FAILED_DELETE: "Failed to delete brand.",
};

const BRAND_CLOUDINARY_FOLDER = "vendo/brands";
const BRAND_CACHE_TTL = 60;
const BRAND_CACHE_PREFIX = "brands:v2";

module.exports = {
    BRAND_MESSAGES,
    BRAND_CLOUDINARY_FOLDER,
    BRAND_CACHE_TTL,
    BRAND_CACHE_PREFIX,
};