"use strict";

const {
    Product,
    ProductVariant,
    Category,
    Brand,
    LaptopSpecification,
} = require("../../../../../models");

const findAndCountAll = ({ where, limit, offset }) =>
    Product.findAndCountAll({
        where,
        distinct: true,
        limit,
        offset,
        order: [
            ["createdAt", "DESC"],
            ["id", "DESC"],
        ],
        attributes: {
            exclude: ["categoryId", "brandId"],
        },
        include: [
            {
                model: Category,
                as: "category",
                attributes: ["id", "name"],
            },
            {
                model: Brand,
                as: "brand",
                attributes: ["id", "name"],
            },
            {
                model: ProductVariant,
                as: "variants",
                attributes: [
                    "id",
                    "productId",
                    "variantName",
                    "sku",
                    "sellingPrice",
                    "isActive",
                ],
            },
            {
                model: LaptopSpecification,
                as: "laptopSpecification",
                attributes: [
                    "id",
                    "processor",
                    "generation",
                    "ram",
                    "storage",
                    "gpu",
                    "displaySize",
                    "resolution",
                    "refreshRate",
                    "battery",
                    "operatingSystem",
                ],
            },
        ],
    });

const findByIdWithDetails = (id, options = {}) =>
    Product.findByPk(id, {
        attributes: {
            exclude: ["categoryId", "brandId"],
        },
        include: [
            {
                model: Category,
                as: "category",
                attributes: ["id", "name"],
            },
            {
                model: Brand,
                as: "brand",
                attributes: ["id", "name"],
            },
            {
                model: ProductVariant,
                as: "variants",
                attributes: [
                    "id",
                    "productId",
                    "variantName",
                    "sku",
                    "costPrice",
                    "sellingPrice",
                    "isActive",
                    "createdAt",
                    "updatedAt",
                ],
            },
            {
                model: LaptopSpecification,
                as: "laptopSpecification",
                attributes: [
                    "id",
                    "processor",
                    "generation",
                    "ram",
                    "storage",
                    "gpu",
                    "displaySize",
                    "resolution",
                    "refreshRate",
                    "battery",
                    "operatingSystem",
                ],
            },
        ],
        ...options,
    });

const findById = (id, options = {}) => Product.findByPk(id, options);

const findCategoryById = (id, options = {}) => Category.findByPk(id, options);

const findBrandById = (id, options = {}) => Brand.findByPk(id, options);

const createProduct = (data, options = {}) => Product.create(data, options);

module.exports = {
    findAndCountAll,
    findByIdWithDetails,
    findById,
    findCategoryById,
    findBrandById,
    createProduct,
};