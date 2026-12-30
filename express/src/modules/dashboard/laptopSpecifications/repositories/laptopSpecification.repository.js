"use strict";

const { Product, LaptopSpecification } = require("../../../../../models");

const findAndCountAll = ({ limit, offset }) =>
    LaptopSpecification.findAndCountAll({
        order: [["id", "ASC"]],
        include: [
            {
                model: Product,
                as: "product",
                attributes: ["id", "productName"],
            },
        ],
        limit,
        offset,
    });

const findByIdWithProduct = (id) =>
    LaptopSpecification.findByPk(id, {
        include: [
            {
                model: Product,
                as: "product",
                attributes: ["id", "productName"],
            },
        ],
    });

const findById = (id, options = {}) => LaptopSpecification.findByPk(id, options);

const findProductById = (id, options = {}) => Product.findByPk(id, options);

const create = (data, options = {}) => LaptopSpecification.create(data, options);

module.exports = {
    findAndCountAll,
    findByIdWithProduct,
    findById,
    findProductById,
    create,
};