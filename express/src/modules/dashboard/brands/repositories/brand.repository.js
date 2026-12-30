"use strict";

const { Op } = require("sequelize");
const { Brand, Product } = require("../../../../../models");

const findAndCountAll = ({ search, includeProducts, limit, offset }) => {
    const where = search
        ? { name: { [Op.iLike]: `%${search}%` } }
        : undefined;

    const queryOptions = {
        where,
        distinct: true,
        limit,
        offset,
        order: [
            ["createdAt", "DESC"],
            ["id", "DESC"],
        ],
    };

    if (includeProducts) {
        queryOptions.include = [
            {
                model: Product,
                as: "products",
                attributes: ["id"],
                required: false,
            },
        ];
    }

    return Brand.findAndCountAll(queryOptions);
};

const findByIdWithProducts = (id) =>
    Brand.findByPk(id, {
        include: [
            {
                model: Product,
                as: "products",
                attributes: [
                    "id",
                    "productName",
                    "description",
                    "price",
                    "image",
                    "isActive",
                ],
            },
        ],
    });

const findById = (id, options = {}) => Brand.findByPk(id, options);

const findOneBySlug = (slug, options = {}) =>
    Brand.findOne({ where: { slug }, ...options });

const findOneByName = (name, options = {}) =>
    Brand.findOne({ where: { name }, ...options });

const createBrand = (data, options = {}) => Brand.create(data, options);

const countProductsByBrandId = (brandId, options = {}) =>
    Product.count({ where: { brandId }, ...options });

module.exports = {
    findAndCountAll,
    findByIdWithProducts,
    findById,
    findOneBySlug,
    findOneByName,
    createBrand,
    countProductsByBrandId,
};