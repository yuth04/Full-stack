"use strict";

const { Op, col, fn, where } = require("sequelize");
const { Category, Product, sequelize } = require("../../../models");
const { getPagination, getPaginationData } = require("../../../utils/pagination");
const productCache = require("../../services/product/productCache");
const {
  clearCategoryCache,
  getCachedCategories,
  setCachedCategories,
} = require("../../services/category/categoryCache");
const {
  uploadImage,
  deleteImage,
} = require("../../services/upload/upload.service");

const MAX_DATABASE_ID = 2_147_483_647;

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getPositiveId = (value) => {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && !value.trim())
  ) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 && id <= MAX_DATABASE_ID
    ? id
    : null;
};

const normalizeName = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    throw createError(400, "Category name is required.");
  }

  const name = value.trim();
  if (name.length > 255) {
    throw createError(400, "Category name must be 255 characters or fewer.");
  }

  return name;
};

const normalizeDescription = (value, defaultValue) => {
  if (value === undefined) return defaultValue;
  if (value === null) return null;
  if (typeof value !== "string") {
    throw createError(400, "Category description must be a string.");
  }

  const description = value.trim();
  if (description.length > 255) {
    throw createError(
      400,
      "Category description must be 255 characters or fewer.",
    );
  }

  return description || null;
};

const normalizeLogo = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== "string") {
    throw createError(400, "Category logo must be a URL or path.");
  }

  const logo = value.trim();
  if (logo.length > 255) {
    throw createError(400, "Category logo must be 255 characters or fewer.");
  }
  return logo || null;
};

const normalizeIsActive = (value, defaultValue) => {
  if (value === undefined) return defaultValue;
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  throw createError(400, "isActive must be a boolean.");
};

const ensureUniqueName = async (name, transaction, exceptId) => {
  const clauses = [where(fn("LOWER", col("name")), name.toLowerCase())];
  if (exceptId) clauses.push({ id: { [Op.ne]: exceptId } });

  const existing = await Category.findOne({
    where: { [Op.and]: clauses },
    transaction,
  });

  if (existing) {
    throw createError(409, "A category with this name already exists.");
  }
};

const invalidateCategoryRelatedCaches = async () => {
  await Promise.all([
    clearCategoryCache(),
    productCache.clearProductCache(),
  ]);
};

const respondWithError = (res, error, message) => {
  if (error.statusCode) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({
      success: false,
      message: "A category with this name already exists.",
    });
  }

  if (error.name === "SequelizeForeignKeyConstraintError") {
    return res.status(409).json({
      success: false,
      message: "Category is referenced by other records and cannot be deleted.",
    });
  }

  console.error(message, error);
  return res.status(500).json({ success: false, message });
};

const getCategories = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req);
    const search = String(req.query.search ?? "").trim();
    const includeProducts = req.query.includeProducts !== "false";

    if (search.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search must be 100 characters or fewer.",
      });
    }

    const cachedData = await getCachedCategories(
      page,
      limit,
      search,
      includeProducts,
    );
    if (cachedData) {
      return res.status(200).json({
        success: true,
        message: "Categories fetched successfully (cache).",
        ...cachedData,
      });
    }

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

    const { count, rows: categories } =
      await Category.findAndCountAll(queryOptions);
    const responseData = {
      data: categories,
      pagination: getPaginationData(count, page, limit),
    };

    await setCachedCategories(
      page,
      limit,
      search,
      responseData,
      includeProducts,
    );

    return res.status(200).json({
      success: true,
      message: "Categories fetched successfully.",
      ...responseData,
    });
  } catch (error) {
    return respondWithError(res, error, "Failed to fetch categories.");
  }
};

const getById = async (req, res) => {
  try {
    const id = getPositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findByPk(id, {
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

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category fetched successfully.",
      data: category,
    });
  } catch (error) {
    return respondWithError(res, error, "Failed to fetch category.");
  }
};

const createCategory = async (req, res) => {
  let transaction;
  let uploadedImage;

  try {
    const body = req.body ?? {};
    const name = normalizeName(body.name);
    const description = normalizeDescription(body.description, null);
    const isActive = normalizeIsActive(body.isActive, true);
    let logo = null;

    if (req.file) {
      uploadedImage = await uploadImage(req.file, "vendo/categories");
      logo = uploadedImage.secure_url;
    }

    transaction = await sequelize.transaction();
    await ensureUniqueName(name, transaction);
    const category = await Category.create(
      { name, description, isActive, logo },
      { transaction },
    );
    await transaction.commit();

    await invalidateCategoryRelatedCaches();

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: category,
    });
  } catch (error) {
    if (transaction && !transaction.finished) await transaction.rollback();
    if (uploadedImage?.public_id) {
      try {
        await deleteImage(uploadedImage.public_id);
      } catch (cleanupError) {
        console.error("New category logo cleanup error:", cleanupError.message);
      }
    }
    return respondWithError(res, error, "Failed to create category.");
  }
};

const updateCategory = async (req, res) => {
  let transaction;
  let uploadedImage;

  try {
    const id = getPositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const body = req.body ?? {};
    const name = body.name === undefined ? undefined : normalizeName(body.name);
    const description =
      body.description === undefined
        ? undefined
        : normalizeDescription(body.description);
    const isActive =
      body.isActive === undefined
        ? undefined
        : normalizeIsActive(body.isActive);
    const logo = req.file ? undefined : normalizeLogo(body.logo);

    if (
      name === undefined &&
      description === undefined &&
      isActive === undefined &&
      logo === undefined &&
      !req.file
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one category field is required.",
      });
    }

    if (req.file) {
      uploadedImage = await uploadImage(req.file, "vendo/categories");
    }

    transaction = await sequelize.transaction();
    const category = await Category.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!category) {
      throw createError(404, "Category not found.");
    }

    if (name !== undefined) {
      await ensureUniqueName(name, transaction, category.id);
    }

    await category.update(
      {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(isActive !== undefined && { isActive }),
        ...(req.file && { logo: normalizeLogo(uploadedImage.secure_url) }),
        ...(!req.file && logo !== undefined && { logo }),
      },
      { transaction },
    );
    await transaction.commit();

    await invalidateCategoryRelatedCaches();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: category,
    });
  } catch (error) {
    if (transaction && !transaction.finished) await transaction.rollback();
    if (uploadedImage?.public_id) {
      try {
        await deleteImage(uploadedImage.public_id);
      } catch (cleanupError) {
        console.error("New category logo cleanup error:", cleanupError.message);
      }
    }
    return respondWithError(res, error, "Failed to update category.");
  }
};

const deleteCategory = async (req, res) => {
  let transaction;

  try {
    const id = getPositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    transaction = await sequelize.transaction();
    const category = await Category.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!category) {
      throw createError(404, "Category not found.");
    }

    const productCount = await Product.count({
      where: { categoryId: id },
      transaction,
    });

    if (productCount > 0) {
      throw createError(
        409,
        "Cannot delete this category because products still reference it.",
      );
    }

    await category.destroy({ transaction });
    await transaction.commit();

    await invalidateCategoryRelatedCaches();

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
      data: null,
    });
  } catch (error) {
    if (transaction && !transaction.finished) await transaction.rollback();
    return respondWithError(res, error, "Failed to delete category.");
  }
};

module.exports = {
  getCategories,
  getById,
  createCategory,
  updateCategory,
  deleteCategory,
};
