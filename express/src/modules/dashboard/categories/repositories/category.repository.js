"use strict";

const { Op, col, fn, where } = require("sequelize");
const { Category, Product } = require("../../../../../models");

const findAndCountAll = ({ search, includeProducts, limit, offset }) => {
    const queryOptions = {
        where: search ? { name: { [Op.iLike]: `%${search}%` } } : undefined,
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

    return Category.findAndCountAll(queryOptions);
};

const findByIdWithProducts = (id) =>
    Category.findByPk(id, {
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

const findById = (id, options = {}) => Category.findByPk(id, options);

const findByNameCaseInsensitive = (name, options = {}) => {
    const clauses = [where(fn("LOWER", col("name")), name.toLowerCase())];
    if (options.exceptId) clauses.push({ id: { [Op.ne]: options.exceptId } });

    return Category.findOne({
        where: { [Op.and]: clauses },
        transaction: options.transaction,
    });
};

const createCategory = (data, options = {}) => Category.create(data, options);

const countProductsByCategoryId = (categoryId, options = {}) =>
    Product.count({ where: { categoryId }, ...options });

module.exports = {
    findAndCountAll,
    findByIdWithProducts,
    findById,
    findByNameCaseInsensitive,
    createCategory,
    countProductsByCategoryId,
};