"use strict";

const service = require("../services/clientBrand.service");
const { CLIENT_MESSAGES } = require("../../shared/client.constants");
const { createClientHandler } = require("../../shared/clientSerializers");

module.exports = {
    listBrands: createClientHandler(
        (req) => service.listBrands(req.query),
        CLIENT_MESSAGES.BRANDS_LIST_SUCCESS,
        CLIENT_MESSAGES.BRANDS_LIST_FAIL,
    ),
};