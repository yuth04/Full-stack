"use strict";

const {
  Product,
  ProductVariant,
  ProductSerialNumber,
  InventoryBatch,
  sequelize,
} = require("../../../models");
const { getPagination, getPaginationData } = require("../../../utils/pagination");
const productCache = require("../../services/product/productCache");
const {
  clearProductVariantCache,
  getCachedProductVariants,
  setCachedProductVariants,
} = require("../../services/product/productVariantCache");
const {
  normalizeVariantData,
} = require("../../services/product/productVariant.service");

const getPositiveId = (value) => {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && !value.trim())
  ) {
    return null;
  }
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const respondWithError = (res, error, message) => {
  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }
  if (
    error.name === "SequelizeUniqueConstraintError" ||
    error.name === "SequelizeForeignKeyConstraintError"
  ) {
    return res.status(409).json({
      success: false,
      message:
        error.name === "SequelizeUniqueConstraintError"
          ? "SKU already exists."
          : "Variant is referenced by other records and cannot be changed.",
    });
  }

  console.error(message, error);
  return res.status(500).json({ success: false, message });
};

const invalidateVariantRelatedCaches = async (productId) => {
  await Promise.all([
    clearProductVariantCache(),
    productCache.clearProductCache(productId),
  ]);
};

const getProductVariants = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req);
    const cachedData = await getCachedProductVariants(page, limit);
    if (cachedData) {
      return res.status(200).json({
        success: true,
        message: "Product variants fetched successfully (cache).",
        ...cachedData,
      });
    }

    const { count, rows: variants } = await ProductVariant.findAndCountAll({
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: Product,
          as: "product",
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
      limit,
      offset,
    });

    const responseData = {
      data: variants,
      pagination: getPaginationData(count, page, limit),
    };
    await setCachedProductVariants(page, limit, responseData);

    return res.status(200).json({
      success: true,
      message: "Product variants fetched successfully.",
      ...responseData,
    });
  } catch (error) {
    return respondWithError(res, error, "Failed to fetch product variants.");
  }
};

const getProductVariantsByProduct = async (req, res) => {
  try {
    const productId = getPositiveId(req.params.productId);
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const variants = await ProductVariant.findAll({
      where: { productId },
      order: [["createdAt", "ASC"], ["id", "ASC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Product variants fetched successfully.",
      data: variants,
    });
  } catch (error) {
    return respondWithError(res, error, "Failed to fetch product variants.");
  }
};

const getProductVariantById = async (req, res) => {
  try {
    const id = getPositiveId(req.params.id);
    const productId = req.params.productId === undefined
      ? undefined
      : getPositiveId(req.params.productId);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid product variant ID.",
      });
    }
    if (req.params.productId !== undefined && !productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const variant = await ProductVariant.findOne({
      where: productId ? { id, productId } : { id },
      include: [
        {
          model: Product,
          as: "product",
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

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product variant fetched successfully.",
      data: variant,
    });
  } catch (error) {
    return respondWithError(res, error, "Failed to fetch product variant.");
  }
};

const getBySku = async (req, res) => {
  try {
    const sku = String(req.query.sku || "").trim();
    if (!sku) {
      return res.status(400).json({
        success: false,
        message: "SKU is required.",
      });
    }

    const variant = await ProductVariant.findOne({
      where: { sku },
      include: [{ model: Product, as: "product" }],
    });

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product variant fetched successfully.",
      data: variant,
    });
  } catch (error) {
    return respondWithError(res, error, "Failed to fetch product variant.");
  }
};

const createProductVariant = async (req, res) => {
  let transaction;

  try {
    const body = req.body ?? {};
    const routeProductId = req.params.productId === undefined
      ? undefined
      : getPositiveId(req.params.productId);
    const bodyProductId = body.productId ?? body.product_id;
    if (req.params.productId !== undefined && !routeProductId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }
    if (
      routeProductId &&
      bodyProductId !== undefined &&
      getPositiveId(bodyProductId) !== routeProductId
    ) {
      return res.status(400).json({
        success: false,
        message: "Product ID does not match the product in the route.",
      });
    }
    const productId = routeProductId ?? getPositiveId(bodyProductId);
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "A valid product ID is required.",
      });
    }

    const variantData = normalizeVariantData(body);
    transaction = await sequelize.transaction();

    const product = await Product.findByPk(productId, { transaction });
    if (!product) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    const variant = await ProductVariant.create(
      { ...variantData, productId },
      { transaction },
    );
    await transaction.commit();
    await invalidateVariantRelatedCaches(productId);

    return res.status(201).json({
      success: true,
      message: "Product variant created successfully.",
      data: variant,
    });
  } catch (error) {
    if (transaction && !transaction.finished) await transaction.rollback();
    return respondWithError(res, error, "Failed to create product variant.");
  }
};

const updateProductVariant = async (req, res) => {
  let transaction;

  try {
    const body = req.body ?? {};
    const id = getPositiveId(req.params.id);
    const routeProductId = req.params.productId === undefined
      ? undefined
      : getPositiveId(req.params.productId);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid product variant ID.",
      });
    }
    if (req.params.productId !== undefined && !routeProductId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const requestedProductId = body.productId ?? body.product_id;
    const variantData = normalizeVariantData(body, { requireName: false });
    if (!Object.keys(variantData).length) {
      return res.status(400).json({
        success: false,
        message: "At least one variant field is required.",
      });
    }

    transaction = await sequelize.transaction();
    const variant = await ProductVariant.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!variant) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Product variant not found.",
      });
    }

    if (routeProductId !== undefined && routeProductId !== variant.productId) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Product variant not found.",
      });
    }

    if (
      requestedProductId !== undefined &&
      getPositiveId(requestedProductId) !== variant.productId
    ) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: "A variant cannot be moved to another product.",
      });
    }

    await variant.update(variantData, { transaction });
    await transaction.commit();
    await invalidateVariantRelatedCaches(variant.productId);

    return res.status(200).json({
      success: true,
      message: "Product variant updated successfully.",
      data: variant,
    });
  } catch (error) {
    if (transaction && !transaction.finished) await transaction.rollback();
    return respondWithError(res, error, "Failed to update product variant.");
  }
};

const deleteProductVariant = async (req, res) => {
  let transaction;

  try {
    const id = getPositiveId(req.params.id);
    const routeProductId = req.params.productId === undefined
      ? undefined
      : getPositiveId(req.params.productId);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid product variant ID.",
      });
    }
    if (req.params.productId !== undefined && !routeProductId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    transaction = await sequelize.transaction();
    const variant = await ProductVariant.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!variant) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Product variant not found.",
      });
    }

    if (routeProductId !== undefined && routeProductId !== variant.productId) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: "Product variant not found.",
      });
    }

    const [serialCount, batchCount] = await Promise.all([
      ProductSerialNumber.count({
        where: { variantId: id },
        transaction,
      }),
      InventoryBatch.count({
        where: { variantId: id },
        transaction,
      }),
    ]);

    if (serialCount || batchCount) {
      await transaction.rollback();
      return res.status(409).json({
        success: false,
        message:
          "Cannot delete a variant referenced by serial numbers or inventory batches.",
      });
    }

    const productId = variant.productId;
    await variant.destroy({ transaction });
    await transaction.commit();
    await invalidateVariantRelatedCaches(productId);

    return res.status(200).json({
      success: true,
      message: "Product variant deleted successfully.",
      data: null,
    });
  } catch (error) {
    if (transaction && !transaction.finished) await transaction.rollback();
    return respondWithError(res, error, "Failed to delete product variant.");
  }
};

module.exports = {
  getProductVariants,
  getProductVariantsByProduct,
  getBySku,
  getProductVariantById,
  createProductVariant,
  updateProductVariant,
  deleteProductVariant,
};
