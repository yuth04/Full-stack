"use strict";

const MAX_DATABASE_ID = 2_147_483_647;

const CATEGORY_MESSAGES = {
    LIST_SUCCESS: "Categories fetched successfully.",
    LIST_CACHE_SUCCESS: "Categories fetched successfully (cache).",
    GET_SUCCESS: "Category fetched successfully.",
    NOT_FOUND: "Category not found.",
    INVALID_ID: "Invalid category ID.",
    NAME_REQUIRED: "Category name is required.",
    NAME_TOO_LONG: "Category name must be 255 characters or fewer.",
    DESCRIPTION_INVALID: "Category description must be a string.",
    DESCRIPTION_TOO_LONG: "Category description must be 255 characters or fewer.",
    LOGO_INVALID: "Category logo must be a URL or path.",
    LOGO_TOO_LONG: "Category logo must be 255 characters or fewer.",
    IS_ACTIVE_INVALID: "isActive must be a boolean.",
    SEARCH_TOO_LONG: "Search must be 100 characters or fewer.",
    NAME_EXISTS: "A category with this name already exists.",
    UNIQUE_CONFLICT: "A category with this name already exists.",
    DELETE_HAS_PRODUCTS: "Cannot delete this category because products still reference it.",
    FK_CONFLICT: "Category is referenced by other records and cannot be deleted.",
    CREATE_SUCCESS: "Category created successfully.",
    UPDATE_SUCCESS: "Category updated successfully.",
    DELETE_SUCCESS: "Category deleted successfully.",
    NO_UPDATE_FIELDS: "At least one category field is required.",
    FAILED_LIST: "Failed to fetch categories.",
    FAILED_GET: "Failed to fetch category.",
    FAILED_CREATE: "Failed to create category.",
    FAILED_UPDATE: "Failed to update category.",
    FAILED_DELETE: "Failed to delete category.",
};

const CATEGORY_CLOUDINARY_FOLDER = "vendo/categories";
const CATEGORY_CACHE_TTL = 60;
const CATEGORY_CACHE_PREFIX = "categories:v2";

module.exports = {
    MAX_DATABASE_ID,
    CATEGORY_MESSAGES,
    CATEGORY_CLOUDINARY_FOLDER,
    CATEGORY_CACHE_TTL,
    CATEGORY_CACHE_PREFIX,
};