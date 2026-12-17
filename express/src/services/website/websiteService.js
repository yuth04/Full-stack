"use strict";

const { Op } = require("sequelize");
const {
  Brand,
  Category,
  LaptopSpecification,
  Product,
  ProductImage,
  ProductVariant,
} = require("../../../models");
const inventoryService = require("../inventory/inventoryService");
const {
  getStorefrontWarehouseIds,
} = require("./storefrontConfig");
const websiteCache = require("./websiteCache");

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 24;
const MAX_DATABASE_ID = 2_147_483_647;

const createError = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });

const requireString = (value, name) => {
  if (typeof value !== "string") {
    throw createError(400, `Invalid ${name}.`);
  }
  return value;
};

const validateSlug = (value) => {
  const slug = requireString(value, "slug");
  if (
    slug.length > 200 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  ) {
    throw createError(400, "Invalid slug.");
  }
  return slug;
};

const parsePositiveInteger = (value, name, defaultValue) => {
  if (value === undefined && defaultValue !== undefined) return defaultValue;
  const stringValue = requireString(value, name);
  if (!/^[1-9]\d*$/.test(stringValue)) {
    throw createError(400, `Invalid ${name}.`);
  }
  const number = Number(stringValue);
  if (!Number.isSafeInteger(number) || number > MAX_DATABASE_ID) {
    throw createError(400, `Invalid ${name}.`);
  }
  return number;
};

const parsePriceBound = (value, name) => {
  if (value === undefined) return null;
  if (typeof value === "boolean") {
    throw createError(400, `Invalid ${name}.`);
  }
  const stringValue = String(value).trim();
  if (!stringValue || !/^\d+(?:\.\d+)?$/.test(stringValue)) {
    throw createError(400, `Invalid ${name}.`);
  }
  const number = Number(stringValue);
  if (!Number.isFinite(number) || number < 0) {
    throw createError(400, `Invalid ${name}.`);
  }
  return number;
};

const parseOptionalSlugFilter = (value, name) => {
  if (value === undefined) return null;
  const trimmed = requireString(value, name).trim();
  if (!trimmed) return null;
  return validateSlug(trimmed);
};

const parsePageAndLimit = (query) => {
  const page = parsePositiveInteger(query.page, "page", 1);
  const limit = parsePositiveInteger(query.limit, "limit", DEFAULT_LIMIT);
  if (limit > MAX_LIMIT) {
    throw createError(400, `limit must not exceed ${MAX_LIMIT}.`);
  }
  return { page, limit, offset: (page - 1) * limit };
};

const parseSearchQuery = (value) => {
  if (value === undefined) return null;
  const query = requireString(value, "search query").trim();
  if (!query) return null;
  if (query.length < 2 || query.length > 100) {
    throw createError(400, "Search query must be between 2 and 100 characters.");
  }
  return query;
};

const parseBoolean = (value, name, defaultValue = false) => {
  if (value === undefined) return defaultValue;
  if (value === "true") return true;
  if (value === "false") return false;
  throw createError(400, `${name} must be true or false.`);
};

const escapeLikePattern = (value) => value.replace(/[\\%_]/g, "\\$&");

const parseProductFilters = (query, { categoryId } = {}) => {
  const { page, limit, offset } = parsePageAndLimit(query);
  const search = parseSearchQuery(query.q);
  const sort = query.sort === undefined ? "newest" : requireString(query.sort, "sort");
  const orderBy = {
    newest: [["createdAt", "DESC"], ["id", "DESC"]],
    price_asc: [["price", "ASC"], ["id", "ASC"]],
    price_desc: [["price", "DESC"], ["id", "DESC"]],
    name_asc: [["productName", "ASC"], ["id", "ASC"]],
  }[sort];
  if (!orderBy) {
    throw createError(400, "sort must be newest, price_asc, price_desc, or name_asc.");
  }

  const filterCategoryId = categoryId === undefined
    ? (query.categoryId === undefined
      ? null
      : parsePositiveInteger(query.categoryId, "categoryId"))
    : categoryId;
  const brandId = query.brandId === undefined
    ? null
    : parsePositiveInteger(query.brandId, "brandId");

  const categorySlug = categoryId === undefined
    ? parseOptionalSlugFilter(query.category, "category")
    : null;
  const brandSlug = parseOptionalSlugFilter(query.brand, "brand");

  const minPrice = parsePriceBound(query.minPrice, "minPrice");
  const maxPrice = parsePriceBound(query.maxPrice, "maxPrice");
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    throw createError(400, "minPrice must not exceed maxPrice.");
  }

  return {
    page,
    limit,
    offset,
    search,
    sort,
    orderBy,
    categoryId: filterCategoryId,
    brandId,
    categorySlug,
    brandSlug,
    minPrice,
    maxPrice,
    inStockOnly: parseBoolean(query.inStockOnly, "inStockOnly"),
  };
};

const toPlain = (record) => (
  record && typeof record.get === "function"
    ? record.get({ plain: true })
    : record
);

const toPublicImageUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return null;
  const image = value.trim();

  if (/^https?:\/\//i.test(image)) {
    try {
      const url = new URL(image);
      if (
        url.protocol !== "https:" ||
        url.username ||
        url.password
      ) {
        return null;
      }
      return url.toString();
    } catch {
      return null;
    }
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(image)) return null;
  if (image.startsWith("//")) return null;
  const normalized = image.replace(/\\/g, "/").replace(/^\/+/, "");
  const segments = normalized.split("/").filter(Boolean);
  if (
    segments.length === 0 ||
    segments.some((segment) => segment === "." || segment === "..")
  ) {
    return null;
  }

  const uploadPath = segments[0] === "uploads"
    ? segments
    : ["uploads", ...segments];
  return `/${uploadPath.map((segment) => encodeURIComponent(segment)).join("/")}`;
};

const toPublicCategory = (record) => {
  if (!record) return null;
  const category = toPlain(record);
  return {
    id: category.id,
    slug: category.slug,
    name: category.name,
    description: category.description || null,
    imageUrl: toPublicImageUrl(category.logo),
  };
};

const toPublicBrand = (record) => {
  if (!record) return null;
  const brand = toPlain(record);
  return {
    id: brand.id,
    slug: brand.slug,
    name: brand.name,
    logoUrl: toPublicImageUrl(brand.logo),
  };
};

const getPublicImages = (product) => {
  const sourceImages = [
    ...(product.image ? [{ imageUrl: product.image, isPrimary: true }] : []),
    ...(Array.isArray(product.images) ? product.images : []),
  ];
  const seen = new Set();
  return sourceImages
    .sort((left, right) => Number(Boolean(right.isPrimary)) - Number(Boolean(left.isPrimary)))
    .reduce((images, image) => {
      const imageUrl = toPublicImageUrl(image.imageUrl || image.image);
      if (!imageUrl || seen.has(imageUrl)) return images;
      seen.add(imageUrl);
      images.push({ imageUrl, isPrimary: Boolean(image.isPrimary) });
      return images;
    }, []);
};

const toPublicProductListItem = (record) => {
  const product = toPlain(record);
  return {
    id: product.id,
    slug: product.slug,
    name: product.productName,
    description: product.description || null,
    imageUrl: getPublicImages(product)[0]?.imageUrl || null,
    price: product.price == null ? null : String(product.price),
    category: toPublicCategory(product.category),
    brand: toPublicBrand(product.brand),
  };
};

const toPublicProductDetail = (record) => {
  const product = toPlain(record);
  const specifications = toPlain(product.laptopSpecification);
  const specificationFields = [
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
  ];

  return {
    ...toPublicProductListItem(product),
    images: getPublicImages(product),
    variants: (product.variants || []).map((variantRecord) => {
      const variant = toPlain(variantRecord);
      return {
        id: variant.id,
        name: variant.variantName,
        sku: variant.sku || null,
        sellingPrice: variant.sellingPrice == null
          ? null
          : String(variant.sellingPrice),
      };
    }),
    specifications: specifications
      ? specificationFields.reduce((result, key) => {
        const value = specifications[key];
        if (value !== null && value !== undefined && value !== "") {
          result[key] = value;
        }
        return result;
      }, {})
      : {},
  };
};

const makePagination = ({ page, limit, total }) => ({
  current_page: page,
  per_page: limit,
  total,
  total_pages: Math.ceil(total / limit),
});

const stableQueryKey = (prefix, values) => {
  const stableValues = Object.keys(values)
    .sort()
    .reduce((result, key) => {
      result[key] = values[key];
      return result;
    }, {});
  return `${prefix}${encodeURIComponent(JSON.stringify(stableValues))}`;
};

const getProductListing = async (query, options = {}) => {
  const filters = parseProductFilters(query, options);

  let resolvedCategoryId = filters.categoryId;
  if (resolvedCategoryId === null && filters.categorySlug) {
    const category = await Category.findOne({
      where: { slug: filters.categorySlug, isActive: true },
      attributes: ["id"],
    });
    resolvedCategoryId = category ? category.id : -1;
  }

  let resolvedBrandId = filters.brandId;
  if (resolvedBrandId === null && filters.brandSlug) {
    const brand = await Brand.findOne({
      where: { slug: filters.brandSlug, isActive: true },
      attributes: ["id"],
    });
    resolvedBrandId = brand ? brand.id : -1;
  }

  const cacheable = !filters.inStockOnly;
  const cacheKey = stableQueryKey(websiteCache.PRODUCT_PREFIX, {
    page: filters.page,
    limit: filters.limit,
    q: filters.search,
    sort: filters.sort,
    categoryId: resolvedCategoryId,
    brandId: resolvedBrandId,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  });
  if (cacheable) {
    const cached = await websiteCache.get(cacheKey);
    if (cached) return cached;
  }

  const where = { isActive: true };
  if (resolvedCategoryId !== null) where.categoryId = resolvedCategoryId;
  if (resolvedBrandId !== null) where.brandId = resolvedBrandId;

  if (filters.minPrice !== null && filters.maxPrice !== null) {
    where.price = { [Op.between]: [filters.minPrice, filters.maxPrice] };
  } else if (filters.minPrice !== null) {
    where.price = { [Op.gte]: filters.minPrice };
  } else if (filters.maxPrice !== null) {
    where.price = { [Op.lte]: filters.maxPrice };
  }

  if (filters.search) {
    const pattern = `%${escapeLikePattern(filters.search)}%`;
    const matchingVariants = await ProductVariant.findAll({
      attributes: ["productId"],
      where: {
        isActive: true,
        sku: { [Op.iLike]: pattern },
      },
      group: ["productId"],
      raw: true,
    });
    where[Op.or] = [
      { productName: { [Op.iLike]: pattern } },
      {
        id: {
          [Op.in]: matchingVariants.map((variant) => Number(variant.productId)),
        },
      },
    ];
  }

  if (filters.inStockOnly) {
    const inStockProductIds = await inventoryService.getPublicInStockProductIds({
      warehouseIds: getStorefrontWarehouseIds(),
    });
    where.id = { [Op.in]: inStockProductIds };
  }

  const { count, rows } = await Product.findAndCountAll({
    where,
    attributes: [
      "id",
      "slug",
      "productName",
      "description",
      "image",
      "price",
      "createdAt",
    ],
    include: [
      {
        model: Category,
        as: "category",
        attributes: ["id", "slug", "name", "description", "logo"],
        where: { isActive: true },
        required: resolvedCategoryId !== null,
      },
      {
        model: Brand,
        as: "brand",
        attributes: ["id", "slug", "name", "logo"],
        where: { isActive: true },
        required: resolvedBrandId !== null,
      },
    ],
    distinct: true,
    limit: filters.limit,
    offset: filters.offset,
    order: filters.orderBy,
  });
  const result = {
    items: rows.map(toPublicProductListItem),
    pagination: makePagination({
      page: filters.page,
      limit: filters.limit,
      total: count,
    }),
  };

  if (cacheable) await websiteCache.set(cacheKey, result);
  return result;
};

const listProducts = (query) => getProductListing(query);

const listCategoryProducts = async (slug, query) => {
  const category = await Category.findOne({
    where: { slug: validateSlug(slug), isActive: true },
    attributes: ["id"],
  });
  if (!category) throw createError(404, "Category not found.");
  if (query.categoryId !== undefined) {
    throw createError(400, "categoryId is not supported on category product routes.");
  }
  return getProductListing(query, { categoryId: category.id });
};

const listTaxonomy = async ({ model, query, kind }) => {
  const { page, limit, offset } = parsePageAndLimit(query);
  const search = parseSearchQuery(query.q);
  const cachePrefix = kind === "category"
    ? websiteCache.CATEGORY_PREFIX
    : websiteCache.BRAND_PREFIX;
  const cacheKey = stableQueryKey(cachePrefix, {
    page,
    limit,
    q: search,
  });
  const cached = await websiteCache.get(cacheKey);
  if (cached) return cached;

  const where = { isActive: true };
  if (search) where.name = { [Op.iLike]: `%${escapeLikePattern(search)}%` };
  const attributes = kind === "category"
    ? ["id", "slug", "name", "description", "logo"]
    : ["id", "slug", "name", "logo"];
  const { count, rows } = await model.findAndCountAll({
    where,
    attributes,
    limit,
    offset,
    order: [["name", "ASC"], ["id", "ASC"]],
  });
  const result = {
    items: rows.map(kind === "category" ? toPublicCategory : toPublicBrand),
    pagination: makePagination({ page, limit, total: count }),
  };
  await websiteCache.set(cacheKey, result);
  return result;
};

const listCategories = (query) =>
  listTaxonomy({ model: Category, query, kind: "category" });

const listBrands = (query) =>
  listTaxonomy({ model: Brand, query, kind: "brand" });

const getProductBySlug = async (value) => {
  const slug = validateSlug(value);
  const cacheKey = `${websiteCache.PRODUCT_PREFIX}detail:${encodeURIComponent(slug)}`;
  const cached = await websiteCache.get(cacheKey);
  if (cached) return cached;

  const product = await Product.findOne({
    where: { slug, isActive: true },
    attributes: [
      "id",
      "slug",
      "productName",
      "description",
      "image",
      "price",
    ],
    include: [
      {
        model: Category,
        as: "category",
        attributes: ["id", "slug", "name", "description", "logo"],
        where: { isActive: true },
        required: false,
      },
      {
        model: Brand,
        as: "brand",
        attributes: ["id", "slug", "name", "logo"],
        where: { isActive: true },
        required: false,
      },
      {
        model: ProductVariant,
        as: "variants",
        attributes: ["id", "variantName", "sku", "sellingPrice"],
        where: { isActive: true },
        required: false,
      },
      {
        model: ProductImage,
        as: "images",
        attributes: ["imageUrl", "isPrimary"],
        required: false,
      },
      {
        model: LaptopSpecification,
        as: "laptopSpecification",
        attributes: [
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
        required: false,
      },
    ],
  });
  if (!product) throw createError(404, "Product not found.");

  const result = toPublicProductDetail(product);
  await websiteCache.set(cacheKey, result);
  return result;
};

const getProductAvailability = async (value, query = {}) => {
  const slug = validateSlug(value);
  const product = await Product.findOne({
    where: { slug, isActive: true },
    attributes: ["id"],
    include: [
      {
        model: ProductVariant,
        as: "variants",
        attributes: ["id"],
        where: { isActive: true },
        required: false,
      },
    ],
  });
  if (!product) throw createError(404, "Product not found.");

  const productData = toPlain(product);
  const activeVariants = productData.variants || [];
  const variantId = query.variantId === undefined
    ? null
    : parsePositiveInteger(query.variantId, "variantId");
  let variantIds;
  if (variantId !== null) {
    if (!activeVariants.some((variant) => Number(variant.id) === variantId)) {
      throw createError(404, "Product variant not found.");
    }
    variantIds = [variantId];
  } else {
    variantIds = activeVariants.length
      ? activeVariants.map((variant) => Number(variant.id))
      : null;
  }

  const warehouseIds = getStorefrontWarehouseIds();
  const availableByVariant = await inventoryService.getPublicAvailability({
    productId: productData.id,
    variantIds,
    warehouseIds,
  });
  const inStock = variantId !== null
    ? (availableByVariant.get(variantId) || 0) > 0
    : variantIds === null
      ? (availableByVariant.get(null) || 0) > 0
      : variantIds.some((id) => (availableByVariant.get(id) || 0) > 0);

  return {
    productSlug: slug,
    ...(variantId !== null ? { variantId } : {}),
    inStock,
  };
};

module.exports = {
  listProducts,
  listCategories,
  listBrands,
  listCategoryProducts,
  getProductBySlug,
  getProductAvailability,
  parsePageAndLimit,
  parseProductFilters,
  toPublicImageUrl,
  toPublicProductListItem,
  toPublicProductDetail,
};