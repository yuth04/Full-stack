"use strict";

const { Op } = require("sequelize");
const { Brand, Product, sequelize } = require("../../../models");
const { getPagination, getPaginationData } = require("../../../utils/pagination");
const productCache = require("../../services/product/productCache");
const {
  clearBrandCache,
  getCachedBrands,
  setCachedBrands,
} = require("../../services/brand/brandCache");
const {
  uploadImage,
  deleteImage,
} = require("../../services/upload/upload.service");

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
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const normalizeName = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    throw createError(400, "Brand name is required.");
  }

  const name = value.trim();
  if (name.length > 255) {
    throw createError(400, "Brand name must be 255 characters or fewer.");
  }

  return name;
};

const normalizeLogo = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== "string") {
    throw createError(400, "Brand logo must be a URL or path.");
  }

  const logo = value.trim();
  if (logo.length > 255) {
    throw createError(400, "Brand logo must be 255 characters or fewer.");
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

const createSlug = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "brand";

const findAvailableSlug = async (name, transaction, exceptId) => {
  const baseSlug = createSlug(name);

  for (let suffix = 1; suffix <= 10000; suffix += 1) {
    const slug = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`;
    const existing = await Brand.findOne({
      where: { slug },
      transaction,
    });

    if (!existing || existing.id === exceptId) return slug;
  }

  throw createError(409, "Unable to generate a unique brand slug.");
};

const ensureUniqueName = async (name, transaction, exceptId) => {
  const existing = await Brand.findOne({
    where: { name },
    transaction,
  });

  if (existing && existing.id !== exceptId) {
    throw createError(409, "A brand with this name already exists.");
  }
};

const invalidateBrandRelatedCaches = async () => {
  await Promise.all([
    clearBrandCache(),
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
      message: "A brand with this name or slug already exists.",
    });
  }

  if (error.name === "SequelizeForeignKeyConstraintError") {
    return res.status(409).json({
      success: false,
      message: "Brand is referenced by other records and cannot be deleted.",
    });
  }

  console.error(message, error);
  return res.status(500).json({ success: false, message });
};

const getBrands = async (req, res) => {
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

    const cachedData = await getCachedBrands(
      page,
      limit,
      search,
      includeProducts,
    );
    if (cachedData) {
      return res.status(200).json({
        success: true,
        message: "Brands fetched successfully (cache).",
        ...cachedData,
      });
    }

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

    const { count, rows: brands } =
      await Brand.findAndCountAll(queryOptions);

    const responseData = {
      data: brands,
      pagination: getPaginationData(count, page, limit),
    };
    await setCachedBrands(
      page,
      limit,
      search,
      responseData,
      includeProducts,
    );

    return res.status(200).json({
      success: true,
      message: "Brands fetched successfully.",
      ...responseData,
    });
  } catch (error) {
    return respondWithError(res, error, "Failed to fetch brands.");
  }
};

const getBrandById = async (req, res) => {
  try {
    const id = getPositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid brand ID.",
      });
    }

    const brand = await Brand.findByPk(id, {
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

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: "Brand not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Brand fetched successfully.",
      data: brand,
    });
  } catch (error) {
    return respondWithError(res, error, "Failed to fetch brand.");
  }
};

const createBrand = async (req, res) => {
  let transaction;
  let uploadedImage;

  try {
    const body = req.body ?? {};
    const name = normalizeName(body.name);
    const isActive = normalizeIsActive(body.isActive, true);
    let logo = normalizeLogo(body.logo);

    if (req.file) {
      uploadedImage = await uploadImage(req.file, "vendo/brands");
      logo = normalizeLogo(uploadedImage.secure_url);
    }

    transaction = await sequelize.transaction();
    await ensureUniqueName(name, transaction);
    const slug = await findAvailableSlug(name, transaction);
    const brand = await Brand.create(
      { name, slug, logo: logo ?? null, isActive },
      { transaction },
    );
    await transaction.commit();

    await invalidateBrandRelatedCaches();

    return res.status(201).json({
      success: true,
      message: "Brand created successfully.",
      data: brand,
    });
  } catch (error) {
    if (transaction && !transaction.finished) await transaction.rollback();
    if (uploadedImage?.public_id) {
      try {
        await deleteImage(uploadedImage.public_id);
      } catch (cleanupError) {
        console.error("New brand logo cleanup error:", cleanupError.message);
      }
    }
    return respondWithError(res, error, "Failed to create brand.");
  }
};

const updateBrand = async (req, res) => {
  let transaction;
  let uploadedImage;

  try {
    const id = getPositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid brand ID.",
      });
    }

    const body = req.body ?? {};
    const name = body.name === undefined ? undefined : normalizeName(body.name);
    const logo = req.file ? undefined : normalizeLogo(body.logo);
    const isActive =
      body.isActive === undefined
        ? undefined
        : normalizeIsActive(body.isActive);

    if (
      name === undefined &&
      logo === undefined &&
      isActive === undefined &&
      !req.file
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one brand field is required.",
      });
    }

    if (req.file) {
      uploadedImage = await uploadImage(req.file, "vendo/brands");
    }

    transaction = await sequelize.transaction();
    const brand = await Brand.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!brand) {
      throw createError(404, "Brand not found.");
    }

    const updates = {};
    if (name !== undefined) {
      await ensureUniqueName(name, transaction, brand.id);
      updates.name = name;
      updates.slug = await findAvailableSlug(name, transaction, brand.id);
    }
    if (req.file) {
      updates.logo = normalizeLogo(uploadedImage.secure_url);
    } else if (logo !== undefined) {
      updates.logo = logo;
    }
    if (isActive !== undefined) updates.isActive = isActive;

    await brand.update(updates, { transaction });
    await transaction.commit();

    await invalidateBrandRelatedCaches();

    return res.status(200).json({
      success: true,
      message: "Brand updated successfully.",
      data: brand,
    });
  } catch (error) {
    if (transaction && !transaction.finished) await transaction.rollback();
    if (uploadedImage?.public_id) {
      try {
        await deleteImage(uploadedImage.public_id);
      } catch (cleanupError) {
        console.error("New brand logo cleanup error:", cleanupError.message);
      }
    }
    return respondWithError(res, error, "Failed to update brand.");
  }
};

const deleteBrand = async (req, res) => {
  let transaction;

  try {
    const id = getPositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid brand ID.",
      });
    }

    transaction = await sequelize.transaction();
    const brand = await Brand.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!brand) {
      throw createError(404, "Brand not found.");
    }

    const productCount = await Product.count({
      where: { brandId: id },
      transaction,
    });

    if (productCount > 0) {
      throw createError(
        409,
        "Cannot delete this brand because products still reference it.",
      );
    }

    await brand.destroy({ transaction });
    await transaction.commit();

    await invalidateBrandRelatedCaches();

    return res.status(200).json({
      success: true,
      message: "Brand deleted successfully.",
      data: null,
    });
  } catch (error) {
    if (transaction && !transaction.finished) await transaction.rollback();
    return respondWithError(res, error, "Failed to delete brand.");
  }
};

module.exports = {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
};
