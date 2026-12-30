"use strict";

const service = require("../services/clientProduct.service");
const { CLIENT_MESSAGES } = require("../../shared/client.constants");
const { createClientHandler } = require("../../shared/clientSerializers");

module.exports = {
    listProducts: createClientHandler(
        (req) => service.listProducts(req.query),
        CLIENT_MESSAGES.PRODUCTS_LIST_SUCCESS,
        CLIENT_MESSAGES.PRODUCTS_LIST_FAIL,
    ),
    getProductBySlug: createClientHandler(
        (req) => service.getProductBySlug(req.params.slug),
        CLIENT_MESSAGES.PRODUCT_GET_SUCCESS,
        CLIENT_MESSAGES.PRODUCT_GET_FAIL,
    ),
    getProductAvailability: createClientHandler(
        (req) => service.getProductAvailability(req.params.slug, req.query),
        CLIENT_MESSAGES.AVAILABILITY_SUCCESS,
        CLIENT_MESSAGES.AVAILABILITY_FAIL,
    ),
    listCategoryProducts: createClientHandler(
        (req) => service.listCategoryProducts(req.params.slug, req.query),
        CLIENT_MESSAGES.CATEGORY_PRODUCTS_SUCCESS,
        CLIENT_MESSAGES.CATEGORY_PRODUCTS_FAIL,
    ),
};