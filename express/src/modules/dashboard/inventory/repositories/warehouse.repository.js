"use strict";

const {
    Warehouse,
    WarehouseLocation,
} = require("../../../../../models");

const findAll = ({ activeOnly = false } = {}) =>
    Warehouse.findAll({
        where: activeOnly ? { isActive: true } : undefined,
        include: [
            {
                model: WarehouseLocation,
                as: "locations",
                required: false,
            },
        ],
        order: [
            ["isDefault", "DESC"],
            ["name", "ASC"],
        ],
    });

const findById = (id, options = {}) => Warehouse.findByPk(id, options);

const create = (data, options = {}) => Warehouse.create(data, options);

const clearDefault = (options = {}) =>
    Warehouse.update({ isDefault: false }, { where: {}, ...options });

const countActive = () => Warehouse.count({ where: { isActive: true } });

const findLocation = (id, options = {}) =>
    WarehouseLocation.findOne({ where: { id }, ...options });

module.exports = {
    findAll,
    findById,
    create,
    clearDefault,
    countActive,
    findLocation,
};