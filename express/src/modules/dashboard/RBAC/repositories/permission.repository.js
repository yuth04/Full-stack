"use strict";

const { Permission } = require("../../../../../models");

const findAllOrdered = () =>
    Permission.findAll({
        attributes: ["id", "name", "description", "createdAt", "updatedAt"],
        order: [["name", "ASC"]],
    });

module.exports = { findAllOrdered };