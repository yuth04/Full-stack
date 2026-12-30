"use strict";

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 24;
const MAX_DATABASE_ID = 2_147_483_647;

const CLIENT_MESSAGES = {
    PRODUCTS_LIST_SUCCESS: "Products retrieved successfully.",
    PRODUCTS_LIST_FAIL: "Unable to retrieve products.",
    CATEGORIES_LIST_SUCCESS: "Categories retrieved successfully.",
    CATEGORIES_LIST_FAIL: "Unable to retrieve categories.",
    BRANDS_LIST_SUCCESS: "Brands retrieved successfully.",
    BRANDS_LIST_FAIL: "Unable to retrieve brands.",
    CATEGORY_PRODUCTS_SUCCESS: "Category products retrieved successfully.",
    CATEGORY_PRODUCTS_FAIL: "Unable to retrieve category products.",
    PRODUCT_GET_SUCCESS: "Product retrieved successfully.",
    PRODUCT_GET_FAIL: "Unable to retrieve product.",
    AVAILABILITY_SUCCESS: "Product availability retrieved successfully.",
    AVAILABILITY_FAIL: "Unable to retrieve product availability.",
};

module.exports = {
    MAX_LIMIT,
    DEFAULT_LIMIT,
    MAX_DATABASE_ID,
    CLIENT_MESSAGES,
};