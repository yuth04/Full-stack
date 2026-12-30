"use strict";

const service = require("../services/clientCategory.service");
const { CLIENT_MESSAGES } = require("../../shared/client.constants");
const { createClientHandler } = require("../../shared/clientSerializers");

module.exports = {
    listCategories: createClientHandler(
        (req) => service.listCategories(req.query),
        CLIENT_MESSAGES.CATEGORIES_LIST_SUCCESS,
        CLIENT_MESSAGES.CATEGORIES_LIST_FAIL,
    ),
};