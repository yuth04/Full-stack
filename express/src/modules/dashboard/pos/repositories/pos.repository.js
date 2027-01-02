
"use strict";

const { Op } = require("sequelize");

const {
    Category,
    InventoryBalance,
    Product,
    ProductVariant,
    Warehouse,
    WarehouseLocation,
} = require("../../../../../models");

const listWarehouses = async (_req, res) => {
    try {
        const warehouses = await posService.listWarehouses();

        return res.json({
            success: true,
            message: "POS warehouses fetched successfully.",
            data: warehouses.map((w) => ({
                id: w.id,
                code: w.code,
                name: w.name,
                isDefault: w.isDefault,
                locations: [],
            })),
        });
    } catch (error) {
        return sendError(
            res,
            error,
            "Failed to fetch POS warehouses."
        );
    }
};

const findActiveWarehouse = (warehouseId) => {
    return Warehouse.findOne({
        where: {
            id: warehouseId,
            isActive: true,
        },
        attributes: ["id", "code", "name"],
    });
};

const findActiveLocation = ({ locationId, warehouseId }) => {
    return WarehouseLocation.findOne({
        where: {
            id: locationId,
            warehouseId,
            isActive: true,
        },
        attributes: ["id"],
    });
};

const findProducts = async ({
    categoryId,
    search,
    limit,
    offset,
}) => {
    const productWhere = {
        isActive: true,
    };

    if (categoryId !== null) {
        productWhere.categoryId = categoryId;
    }

    if (search) {
        productWhere[Op.or] = [
            {
                productName: {
                    [Op.iLike]: `%${search}%`,
                },
            },
            {
                "$variants.sku$": {
                    [Op.iLike]: `%${search}%`,
                },
            },
        ];
    }

    return Product.findAndCountAll({
        where: productWhere,
        attributes: [
            "id",
            "productName",
            "description",
            "image",
            "price",
        ],
        include: [
            {
                model: Category,
                as: "category",
                attributes: ["id", "name"],
                required: false,
            },
            {
                model: ProductVariant,
                as: "variants",
                attributes: [
                    "id",
                    "variantName",
                    "sku",
                    "sellingPrice",
                    "isActive",
                ],
                required: false,
            },
        ],
        distinct: true,
        limit,
        offset,
        order: [
            ["productName", "ASC"],
            ["id", "ASC"],
        ],
    });
};

const findInventoryBalances = ({
    productIds,
    warehouseId,
    locationId,
}) => {
    return InventoryBalance.findAll({
        where: {
            productId: {
                [Op.in]: productIds,
            },
            warehouseId,
            locationId,
        },
        attributes: [
            "productId",
            "variantId",
            "quantityOnHand",
            "quantityReserved",
            "quantityDamaged",
        ],
    });
};

const findCategories = () => {
    return Category.findAll({
        attributes: ["id", "name"],
        order: [["name", "ASC"]],
    });
};

module.exports = {
    listWarehouses,
    findActiveWarehouse,
    findActiveLocation,
    findProducts,
    findInventoryBalances,
    findCategories,
};
