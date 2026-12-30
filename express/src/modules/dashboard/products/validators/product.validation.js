"use strict";

const { MAX_DATABASE_ID } = require("../constants/product.constants");

const parseId = (value) => {
    if (value === undefined || value === null || value === "" || value === "null") return null;
    const num = Number(value);
    return Number.isSafeInteger(num) && num > 0 && num <= MAX_DATABASE_ID ? num : null;
};

const parseBoolean = (value) =>
    value === true || value === "true" || value === 1 || value === "1";

const isValidPrice = (price) => {
    if (price === undefined || price === null || price === "") return false;
    const num = Number(price);
    return Number.isFinite(num) && num >= 0 && num <= 99999999.99;
};

const validateCreateProduct = (body) => {
    const errors = [];
    const { productName, price, categoryId, brandId } = body ?? {};

    if (typeof productName !== "string" || !productName.trim()) {
        errors.push("productName is required.");
    }
    if (price === undefined || price === null || price === "") {
        errors.push("price is required.");
    } else if (!isValidPrice(price)) {
        errors.push("price must be between 0 and 99,999,999.99.");
    }
    if (categoryId && parseId(categoryId) === null) {
        errors.push("Invalid category ID.");
    }
    if (brandId && parseId(brandId) === null) {
        errors.push("Invalid brand ID.");
    }
    return errors;
};

const validateUpdateProduct = (body) => {
    const errors = [];
    const { productName, price, categoryId, brandId } = body ?? {};

    if (productName !== undefined && (typeof productName !== "string" || !productName.trim())) {
        errors.push("productName cannot be empty.");
    }
    if (price !== undefined && !isValidPrice(price)) {
        errors.push("price must be between 0 and 99,999,999.99.");
    }
    if (
        categoryId !== undefined &&
        categoryId !== "" &&
        categoryId !== null &&
        categoryId !== "null" &&
        parseId(categoryId) === null
    ) {
        errors.push("Invalid category ID.");
    }
    if (
        brandId !== undefined &&
        brandId !== "" &&
        brandId !== null &&
        brandId !== "null" &&
        parseId(brandId) === null
    ) {
        errors.push("Invalid brand ID.");
    }
    return errors;
};

module.exports = {
    parseId,
    parseBoolean,
    isValidPrice,
    validateCreateProduct,
    validateUpdateProduct,
};