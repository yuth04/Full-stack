
"use strict";

const posRepository = require("../repositories/pos.repository");
const { getAvailableQuantity } = require("../../inventory/services/inventory.service");

const createError = (message, statusCode) => {
    return Object.assign(new Error(message), {
        statusCode,
    });
};

const listWarehouses = async () => {
    return posRepository.listWarehouses();
};

const getCatalog = async ({
    warehouseId,
    locationId,
    categoryId = null,
    search = "",
    page = 1,
    limit = 24,
}) => {
    const warehouse = await posRepository.findActiveWarehouse(warehouseId);

    if (!warehouse) {
        throw createError("Active warehouse not found.", 404);
    }

    if (locationId !== null) {
        const location = await posRepository.findActiveLocation({
            locationId,
            warehouseId,
        });

        if (!location) {
            throw createError(
                "Active location does not belong to the selected warehouse.",
                400
            );
        }
    }

    const normalizedSearch = String(search).trim();

    const { count, rows: products } =
        await posRepository.findProducts({
            categoryId,
            search: normalizedSearch,
            limit,
            offset: (page - 1) * limit,
        });

    const productIds = products.map((product) => product.id);

    const [balances, categories] = await Promise.all([
        productIds.length
            ? posRepository.findInventoryBalances({
                productIds,
                warehouseId,
                locationId,
            })
            : [],
        posRepository.findCategories(),
    ]);

    const balanceByPosition = new Map(
        balances.map((balance) => [
            `${balance.productId}:${balance.variantId ?? "product"}`,
            balance,
        ])
    );

    const items = products.flatMap((product) => {
        const productData = product.toJSON();
        const variants = productData.variants || [];

        const positions = variants.length
            ? variants
                .filter((variant) => variant.isActive)
                .map((variant) => ({
                    variantId: variant.id,
                    variantName: variant.variantName,
                    sku: variant.sku,
                    price: variant.sellingPrice,
                }))
            : [
                {
                    variantId: null,
                    variantName: null,
                    sku: null,
                    price: productData.price,
                },
            ];

        return positions.map((position) => {
            const balance = balanceByPosition.get(
                `${product.id}:${position.variantId ?? "product"}`
            );

            return {
                productId: product.id,
                productName: product.productName,
                description: product.description,
                image: product.image,
                category: productData.category || null,
                variantId: position.variantId,
                variantName: position.variantName,
                sku: position.sku,
                price: position.price,
                availableStock: balance
                    ? getAvailableQuantity(balance)
                    : 0,
            };
        });
    });

    return {
        warehouse,
        locationId,
        categories,
        data: items,
        pagination: {
            total: count,
            current_page: page,
            per_page: limit,
            last_page: Math.max(Math.ceil(count / limit), 1),
            has_next_page: page * limit < count,
            has_previous_page: page > 1,
        },
    };
};

module.exports = {
    listWarehouses,
    getCatalog,
};
