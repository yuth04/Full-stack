"use strict";

const { Op } = require("sequelize");
const {
    Brand,
    Category,
    LaptopSpecification,
    Product,
    ProductImage,
    ProductVariant,
} = require("../../../../../models");

const findActiveCategoryBySlug = (slug) =>
    Category.findOne({ where: { slug, isActive: true }, attributes: ["id"] });

const findActiveBrandBySlug = (slug) =>
    Brand.findOne({ where: { slug, isActive: true }, attributes: ["id"] });

const findActiveVariantsMatchingSku = (pattern) =>
    ProductVariant.findAll({
        attributes: ["productId"],
        where: { isActive: true, sku: { [Op.iLike]: pattern } },
        group: ["productId"],
        raw: true,
    });

const findProductsAndCount = ({
    where, limit, offset, order, requireCategory, requireBrand,
}) =>
    Product.findAndCountAll({
        where,
        attributes: ["id", "slug", "productName", "description", "image", "price", "createdAt"],
        include: [
            {
                model: Category,
                as: "category",
                attributes: ["id", "slug", "name", "description", "logo"],
                where: { isActive: true },
                required: requireCategory,
            },
            {
                model: Brand,
                as: "brand",
                attributes: ["id", "slug", "name", "logo"],
                where: { isActive: true },
                required: requireBrand,
            },
        ],
        distinct: true,
        limit,
        offset,
        order,
    });

const findProductBySlugWithDetails = (slug) =>
    Product.findOne({
        where: { slug, isActive: true },
        attributes: ["id", "slug", "productName", "description", "image", "price"],
        include: [
            { model: Category, as: "category", attributes: ["id", "slug", "name", "description", "logo"], where: { isActive: true }, required: false },
            { model: Brand, as: "brand", attributes: ["id", "slug", "name", "logo"], where: { isActive: true }, required: false },
            { model: ProductVariant, as: "variants", attributes: ["id", "variantName", "sku", "sellingPrice"], where: { isActive: true }, required: false },
            { model: ProductImage, as: "images", attributes: ["imageUrl", "isPrimary"], required: false },
            {
                model: LaptopSpecification,
                as: "laptopSpecification",
                attributes: [
                    "processor", "generation", "ram", "storage", "gpu",
                    "displaySize", "resolution", "refreshRate", "battery", "operatingSystem",
                ],
                required: false,
            },
        ],
    });

const findProductBySlugWithVariantIds = (slug) =>
    Product.findOne({
        where: { slug, isActive: true },
        attributes: ["id"],
        include: [
            { model: ProductVariant, as: "variants", attributes: ["id"], where: { isActive: true }, required: false },
        ],
    });

module.exports = {
    findActiveCategoryBySlug,
    findActiveBrandBySlug,
    findActiveVariantsMatchingSku,
    findProductsAndCount,
    findProductBySlugWithDetails,
    findProductBySlugWithVariantIds,
};