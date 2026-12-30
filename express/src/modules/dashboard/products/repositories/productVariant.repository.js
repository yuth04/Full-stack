
"use strict";

const { Op } = require("sequelize");
const { ProductVariant, Product } = require("../../../../../models");

const findAll = ({
    page = 1,
    limit = 10,
    search,
    isActive,
} = {}, options = {}) => {
    const where = {};

    if (search) {
        where[Op.or] = [
            { variantName: { [Op.iLike]: `%${search}%` } },
            { sku: { [Op.iLike]: `%${search}%` } },
        ];
    }

    if (isActive !== undefined) {
        where.isActive = isActive;
    }

    return ProductVariant.findAndCountAll({
        where,
        include: [
            {
                model: Product,
                as: "product",
                attributes: ["id", "productName"],
            },
        ],
        order: [
            ["createdAt", "DESC"],
            ["id", "DESC"],
        ],
        limit,
        offset: (page - 1) * limit,
        distinct: true,
        ...options,
    });
};

const findByProductId = (productId, options = {}) =>
    ProductVariant.findAll({
        where: { productId },
        order: [
            ["createdAt", "ASC"],
            ["id", "ASC"],
        ],
        ...options,
    });

const findById = (id, options = {}) =>
    ProductVariant.findByPk(id, options);

const findOneByProduct = (productId, id, options = {}) =>
    ProductVariant.findOne({
        where: { id, productId },
        ...options,
    });

const createVariant = (data, options = {}) =>
    ProductVariant.create(data, options);

const updateVariant = (variant, data, options = {}) =>
    variant.update(data, options);

const deleteVariant = (variant, options = {}) =>
    variant.destroy(options);

module.exports = {
    findAll,
    findByProductId,
    findById,
    findOneByProduct,
    createVariant,
    updateVariant,
    deleteVariant,
};
