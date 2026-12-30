"use strict";

const { Brand } = require("../../../../../models");

const findAndCount = ({ where, attributes, limit, offset }) =>
    Brand.findAndCountAll({
        where,
        attributes,
        limit,
        offset,
        order: [["name", "ASC"], ["id", "ASC"]],
    });

module.exports = { findAndCount };