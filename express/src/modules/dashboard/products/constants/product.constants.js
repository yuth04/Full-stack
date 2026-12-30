"use strict";

const MAX_DATABASE_ID = 2_147_483_647;

const PRODUCT_MESSAGES = {
    IMAGE_REQUIRED: "Please select an image.",
    IMAGE_UPLOAD_SUCCESS: "Image uploaded successfully.",
    LIST_SUCCESS: "Get products successful.",
    LIST_CACHE_SUCCESS: "Get products successful (cache).",
    GET_SUCCESS: "Get product successful.",
    GET_CACHE_SUCCESS: "Get product successful (cache).",
    NOT_FOUND: "Product not found.",
    INVALID_ID: "Invalid product ID.",
    INVALID_CATEGORY_ID: "Invalid category ID.",
    INVALID_BRAND_ID: "Invalid brand ID.",
    CREATE_SUCCESS: "Product created successfully.",
    UPDATE_SUCCESS: "Product updated successfully.",
    DELETE_SUCCESS: "Product deleted successfully.",
    CATEGORY_NOT_FOUND: "Category not found.",
    BRAND_NOT_FOUND: "Brand not found.",
    FAILED_LIST: "Failed to get products.",
    FAILED_GET: "Failed to get product.",
    FAILED_CREATE: "Failed to create product.",
    FAILED_UPDATE: "Failed to update product.",
    FAILED_DELETE: "Failed to delete product.",
    SKU_UNIQUE: "A variant SKU must be unique.",
    FK_CREATE: "The selected category or brand is no longer available.",
    FK_UPDATE: "A selected category or brand is no longer available, or a variant is referenced by other records.",
    FK_DELETE: "This product is used in other records. Deactivate it instead of deleting.",
};

const PRODUCT_CLOUDINARY_FOLDER = "vendo/products";
const PRODUCT_CACHE_TTL = 60;

module.exports = {
    MAX_DATABASE_ID,
    PRODUCT_MESSAGES,
    PRODUCT_CLOUDINARY_FOLDER,
    PRODUCT_CACHE_TTL,
};