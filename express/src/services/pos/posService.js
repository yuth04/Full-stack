"use strict";

const { Op } = require("sequelize");
const {
  Category,
  InventoryBalance,
  Product,
  ProductVariant,
  Warehouse,
  WarehouseLocation,
} = require("../../../models");
const { getAvailableQuantity } = require("../inventory/inventoryService");

const listWarehouses = () => Warehouse.findAll({
  where: { isActive: true },
  attributes: ["id", "code", "name", "isDefault"],
  include: [{
    model: WarehouseLocation,
    as: "locations",
    attributes: ["id", "code", "name"],
    where: { isActive: true },
    required: false,
  }],
  order: [["isDefault", "DESC"], ["name", "ASC"]],
});

const getCatalog = async ({
  warehouseId,
  locationId,
  categoryId,
  search = "",
  page = 1,
  limit = 24,
}) => {
  const warehouse = await Warehouse.findOne({
    where: { id: warehouseId, isActive: true },
    attributes: ["id", "code", "name"],
  });
  if (!warehouse) {
    throw Object.assign(new Error("Active warehouse not found."), {
      statusCode: 404,
    });
  }

  if (locationId !== null) {
    const location = await WarehouseLocation.findOne({
      where: { id: locationId, warehouseId, isActive: true },
      attributes: ["id"],
    });
    if (!location) {
      throw Object.assign(
        new Error("Active location does not belong to the selected warehouse."),
        { statusCode: 400 },
      );
    }
  }

  const productWhere = { isActive: true };
  if (categoryId !== null) productWhere.categoryId = categoryId;
  const normalizedSearch = String(search).trim();
  if (normalizedSearch) {
    productWhere[Op.or] = [
      { productName: { [Op.iLike]: `%${normalizedSearch}%` } },
      { "$variants.sku$": { [Op.iLike]: `%${normalizedSearch}%` } },
    ];
  }

  const { count, rows: products } = await Product.findAndCountAll({
    where: productWhere,
    attributes: ["id", "productName", "description", "image", "price"],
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
        attributes: ["id", "variantName", "sku", "sellingPrice", "isActive"],
        required: false,
      },
    ],
    distinct: true,
    limit,
    offset: (page - 1) * limit,
    order: [["productName", "ASC"], ["id", "ASC"]],
  });

  const productIds = products.map((product) => product.id);
  const [balances, categories] = await Promise.all([
    productIds.length
      ? InventoryBalance.findAll({
        where: {
          productId: { [Op.in]: productIds },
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
      })
      : [],
    Category.findAll({
      attributes: ["id", "name"],
      order: [["name", "ASC"]],
    }),
  ]);
  const balanceByPosition = new Map(
    balances.map((balance) => [
      `${balance.productId}:${balance.variantId ?? "product"}`,
      balance,
    ]),
  );

  const items = products.flatMap((product) => {
    const productData = product.toJSON();
    const variants = productData.variants || [];
    const positions = variants.length
      ? variants.filter((variant) => variant.isActive).map((variant) => ({
          variantId: variant.id,
          variantName: variant.variantName,
          sku: variant.sku,
          price: variant.sellingPrice,
        }))
      : [{
          variantId: null,
          variantName: null,
          sku: null,
          price: productData.price,
        }];

    return positions.map((position) => {
      const balance = balanceByPosition.get(
        `${product.id}:${position.variantId ?? "product"}`,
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
        availableStock: balance ? getAvailableQuantity(balance) : 0,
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

module.exports = { getCatalog, listWarehouses };
