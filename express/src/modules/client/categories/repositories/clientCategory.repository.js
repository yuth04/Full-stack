"use strict";

const { Category } = require("../../../../../models");

const findAndCount = ({ where, attributes, limit, offset }) =>
    Category.findAndCountAll({
        where,
        attributes,
        limit,
        offset,
        order: [["name", "ASC"], ["id", "ASC"]],
    });

module.exports = { findAndCount };