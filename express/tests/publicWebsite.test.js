"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { once } = require("node:events");
const express = require("express");
const { Op } = require("sequelize");
const { createSlug, findAvailableSlug } = require("../utils/slug");
const db = require("../models");
const websiteService = require("../src/services/website/websiteService");
const inventoryService = require("../src/services/inventory/inventoryService");
const { getStorefrontWarehouseIds } = require("../src/services/website/storefrontConfig");
const websiteCache = require("../src/services/website/websiteCache");
const websiteRateLimit = require("../src/middleware/websiteRateLimit");
const apiCors = require("../src/middleware/apiCors");
const { redis } = require("../config/redis");
const productCache = require("../src/services/product/productCache");
const laptopSpecificationController = require("../src/controllers/dashboard/laptopSpecificationController");
const categoryCache = require("../src/services/category/categoryCache");
const brandCache = require("../src/services/brand/brandCache");

test("storefront slugs are normalized and collision-safe", async () => {
  assert.equal(createSlug("Café & Computers"), "cafe-computers");
  assert.equal(createSlug("កុំព្យូទ័រ", "product"), "product");

  const checkedSlugs = [];
  const slug = await findAvailableSlug({
    model: {
      async findOne({ where }) {
        checkedSlugs.push(where.slug);
        return where.slug === "laptop-2" ? null : { id: 1 };
      },
    },
    value: "Laptop",
    fallback: "product",
  });

  assert.deepEqual(checkedSlugs, ["laptop", "laptop-2"]);
  assert.equal(slug, "laptop-2");
});

test("public product DTOs omit internal fields and normalize images", () => {
  const product = {
    id: 7,
    slug: "laptop-7",
    productName: "Laptop",
    description: "A public description",
    price: "899.50",
    qty: 42,
    costPrice: "500.00",
    supplierId: 10,
    serialNumbers: [{ serialNumber: "PRIVATE-SERIAL-001" }],
    image: "products/main image.jpg",
    category: {
      id: 3,
      slug: "computers",
      name: "Computers",
      description: "Computer products",
      logo: "uploads/category.png",
      isActive: true,
    },
    brand: {
      id: 4,
      slug: "example",
      name: "Example",
      logo: "https://res.cloudinary.com/example/image/upload/logo.png",
      costPrice: "not-public",
    },
    variants: [{
      id: 12,
      variantName: "16 GB",
      sku: "LAPTOP-16",
      sellingPrice: "999.00",
      costPrice: "650.00",
      qty: 4,
    }],
    images: [{
      imageUrl: "https://res.cloudinary.com/example/image/upload/main.png",
      isPrimary: true,
      internalPath: "/private/path",
    }],
    laptopSpecification: {
      processor: "Example CPU",
      ram: "16 GB",
      supplierNotes: "private",
    },
  };

  const dto = websiteService.toPublicProductDetail(product);
  assert.equal(dto.name, "Laptop");
  assert.equal(dto.price, "899.50");
  assert.equal(dto.imageUrl, "/uploads/products/main%20image.jpg");
  assert.equal(dto.variants[0].sellingPrice, "999.00");
  assert.equal(dto.specifications.processor, "Example CPU");
  assert.equal(dto.category.imageUrl, "/uploads/category.png");
  assert.equal(dto.brand.logoUrl, "https://res.cloudinary.com/example/image/upload/logo.png");

  const serialized = JSON.stringify(dto);
  for (const privateField of [
    "costPrice",
    "supplierId",
    "supplierNotes",
    "serialNumbers",
    "PRIVATE-SERIAL-001",
    "internalPath",
    "quantityOnHand",
    "qty",
  ]) {
    assert.equal(serialized.includes(privateField), false);
  }
});

test("image URL normalization rejects unsafe schemes and paths", () => {
  assert.equal(websiteService.toPublicImageUrl("http://example.com/image.jpg"), null);
  assert.equal(websiteService.toPublicImageUrl("javascript:alert(1)"), null);
  assert.equal(websiteService.toPublicImageUrl("../private.jpg"), null);
  assert.equal(websiteService.toPublicImageUrl("/uploads/product.jpg"), "/uploads/product.jpg");
});

test("existing dashboard model serialization does not expose storefront slugs", () => {
  const product = db.Product.build({
    id: 1,
    slug: "private-model-field",
    productName: "Laptop",
    price: "10.00",
  });
  const category = db.Category.build({
    id: 2,
    slug: "private-category-field",
    name: "Computers",
  });

  assert.equal(Object.hasOwn(product.toJSON(), "slug"), false);
  assert.equal(Object.hasOwn(category.toJSON(), "slug"), false);
});

test("product list query validates filters and searches active variant SKUs", async () => {
  const originalProductFindAndCountAll = db.Product.findAndCountAll;
  const originalVariantFindAll = db.ProductVariant.findAll;
  const plainProduct = {
    id: 7,
    slug: "laptop-7",
    productName: "Laptop",
    description: null,
    image: null,
    price: "899.50",
    category: null,
    brand: null,
  };

  try {
    db.ProductVariant.findAll = async (options) => {
      assert.equal(options.where.isActive, true);
      assert.ok(options.where.sku);
      return [{ productId: 7 }];
    };
    db.Product.findAndCountAll = async (options) => {
      assert.equal(options.where.isActive, true);
      assert.equal(options.where.brandId, 4);
      assert.equal(options.where.categoryId, 2);
      assert.equal(options.limit, 10);
      assert.equal(options.offset, 10);
      assert.deepEqual(options.order, [["price", "ASC"], ["id", "ASC"]]);
      assert.equal(options.include[0].where.isActive, true);
      assert.equal(options.include[1].where.isActive, true);
      return {
        count: 1,
        rows: [{ get: () => plainProduct }],
      };
    };

    const result = await websiteService.listProducts({
      page: "2",
      limit: "10",
      brandId: "4",
      categoryId: "2",
      q: " SKU-7 ",
      sort: "price_asc",
      inStockOnly: "false",
    });

    assert.equal(result.items.length, 1);
    assert.equal(result.items[0].slug, "laptop-7");
    assert.deepEqual(result.pagination, {
      current_page: 2,
      per_page: 10,
      total: 1,
      total_pages: 1,
    });
    assert.throws(
      () => websiteService.parseProductFilters({ limit: "51" }),
      { statusCode: 400 },
    );
    assert.throws(
      () => websiteService.parseProductFilters({ sort: "cost_desc" }),
      { statusCode: 400 },
    );
  } finally {
    db.Product.findAndCountAll = originalProductFindAndCountAll;
    db.ProductVariant.findAll = originalVariantFindAll;
  }
});

test("category and brand lists return only active public taxonomy fields", async () => {
  const originalCategoryFindAndCountAll = db.Category.findAndCountAll;
  const originalBrandFindAndCountAll = db.Brand.findAndCountAll;
  const originalCacheGet = websiteCache.get;
  const originalCacheSet = websiteCache.set;
  try {
    websiteCache.get = async () => null;
    websiteCache.set = async () => {};
    db.Category.findAndCountAll = async (options) => {
      assert.deepEqual(options.where, { isActive: true });
      assert.deepEqual(options.attributes, ["id", "slug", "name", "description", "logo"]);
      return {
        count: 1,
        rows: [{ get: () => ({ id: 1, slug: "computers", name: "Computers", logo: null, isActive: true, costPrice: 77 }) }],
      };
    };
    db.Brand.findAndCountAll = async (options) => {
      assert.deepEqual(options.where, { isActive: true });
      assert.deepEqual(options.attributes, ["id", "slug", "name", "logo"]);
      return {
        count: 1,
        rows: [{ get: () => ({ id: 2, slug: "acme", name: "Acme", logo: null, isActive: true, supplierId: 88 }) }],
      };
    };

    const categories = await websiteService.listCategories({ page: "1", limit: "5" });
    const brands = await websiteService.listBrands({ page: "1", limit: "5" });
    assert.deepEqual(categories.items, [{ id: 1, slug: "computers", name: "Computers", description: null, imageUrl: null }]);
    assert.deepEqual(brands.items, [{ id: 2, slug: "acme", name: "Acme", logoUrl: null }]);
    assert.equal(JSON.stringify({ categories, brands }).includes("supplierId"), false);
    assert.equal(JSON.stringify({ categories, brands }).includes("costPrice"), false);
  } finally {
    db.Category.findAndCountAll = originalCategoryFindAndCountAll;
    db.Brand.findAndCountAll = originalBrandFindAndCountAll;
    websiteCache.get = originalCacheGet;
    websiteCache.set = originalCacheSet;
  }
});

test("availability is scoped to active storefront warehouses and returns only a boolean", async () => {
  const originalProductFindOne = db.Product.findOne;
  const originalGetPublicAvailability = inventoryService.getPublicAvailability;
  const previousWarehouseIds = process.env.STOREFRONT_WAREHOUSE_IDS;

  try {
    process.env.STOREFRONT_WAREHOUSE_IDS = "12,15";
    db.Product.findOne = async () => ({
      get: () => ({ id: 9, variants: [{ id: 3 }] }),
    });
    inventoryService.getPublicAvailability = async (options) => {
      assert.equal(options.productId, 9);
      assert.deepEqual(options.variantIds, [3]);
      assert.deepEqual(options.warehouseIds, [12, 15]);
      return new Map([[3, 5]]);
    };

    const result = await websiteService.getProductAvailability(
      "laptop-9",
      { variantId: "3" },
    );
    assert.deepEqual(result, {
      productSlug: "laptop-9",
      variantId: 3,
      inStock: true,
    });

    await assert.rejects(
      websiteService.getProductAvailability("laptop-9", { variantId: "4" }),
      { statusCode: 404 },
    );
  } finally {
    db.Product.findOne = originalProductFindOne;
    inventoryService.getPublicAvailability = originalGetPublicAvailability;
    if (previousWarehouseIds === undefined) {
      delete process.env.STOREFRONT_WAREHOUSE_IDS;
    } else {
      process.env.STOREFRONT_WAREHOUSE_IDS = previousWarehouseIds;
    }
  }
});

test("inventory availability uses approved active warehouses and the shared stock formula", async () => {
  const originalFindAll = db.InventoryBalance.findAll;
  try {
    db.InventoryBalance.findAll = async (options) => {
      assert.equal(options.where.productId, 9);
      assert.deepEqual(options.where.warehouseId[Op.in], [12, 15]);
      assert.deepEqual(options.where.variantId[Op.in], [3]);
      assert.deepEqual(options.include[0].where, { isActive: true });
      assert.deepEqual(options.attributes, [
        "variantId",
        "quantityOnHand",
        "quantityReserved",
        "quantityDamaged",
      ]);
      return [
        {
          variantId: "3",
          quantityOnHand: 8,
          quantityReserved: 1,
          quantityDamaged: 2,
        },
        {
          variantId: 3,
          quantityOnHand: 2,
          quantityReserved: 2,
          quantityDamaged: 1,
        },
      ];
    };

    const result = await inventoryService.getPublicAvailability({
      productId: 9,
      variantIds: [3],
      warehouseIds: [12, 15, 12],
    });
    assert.equal(result.get(3), 5);
  } finally {
    db.InventoryBalance.findAll = originalFindAll;
  }
});

test("in-stock catalog filtering uses a parameterized warehouse allowlist", async () => {
  const originalQuery = db.sequelize.query;
  try {
    db.sequelize.query = async (sql, options) => {
      assert.match(sql, /warehouse\."isActive" = TRUE/);
      assert.match(sql, /NOT EXISTS/);
      assert.deepEqual(options.replacements, { warehouseIds: [12, 15] });
      assert.equal(options.type, db.sequelize.QueryTypes.SELECT);
      return [{ productId: "9" }];
    };

    assert.deepEqual(
      await inventoryService.getPublicInStockProductIds({
        warehouseIds: [12, 15, 12],
      }),
      [9],
    );
  } finally {
    db.sequelize.query = originalQuery;
  }
});

test("storefront stock configuration rejects missing, malformed, and duplicate warehouse IDs", () => {
  const previousWarehouseIds = process.env.STOREFRONT_WAREHOUSE_IDS;
  try {
    delete process.env.STOREFRONT_WAREHOUSE_IDS;
    assert.throws(getStorefrontWarehouseIds, { statusCode: 503 });

    process.env.STOREFRONT_WAREHOUSE_IDS = "12,not-an-id";
    assert.throws(getStorefrontWarehouseIds, { statusCode: 503 });

    process.env.STOREFRONT_WAREHOUSE_IDS = "12,12";
    assert.throws(getStorefrontWarehouseIds, { statusCode: 503 });

    process.env.STOREFRONT_WAREHOUSE_IDS = "12,15";
    assert.deepEqual(getStorefrontWarehouseIds(), [12, 15]);
  } finally {
    if (previousWarehouseIds === undefined) {
      delete process.env.STOREFRONT_WAREHOUSE_IDS;
    } else {
      process.env.STOREFRONT_WAREHOUSE_IDS = previousWarehouseIds;
    }
  }
});

test("public endpoints are mounted under /api/v1/public and expose only read routes", () => {
  const apiRouter = require("../src/routes");
  const publicMount = apiRouter.stack.find((layer) =>
    layer.match("/public/products"),
  );
  assert.ok(publicMount);
  const publicRoutes = publicMount.handle.stack
    .filter((layer) => layer.route)
    .map((layer) => ({
      path: layer.route.path,
      methods: Object.keys(layer.route.methods),
    }));

  assert.deepEqual(publicRoutes, [
    { path: "/products", methods: ["get"] },
    { path: "/products/:slug/availability", methods: ["get"] },
    { path: "/products/:slug", methods: ["get"] },
    { path: "/categories", methods: ["get"] },
    { path: "/categories/:slug/products", methods: ["get"] },
    { path: "/brands", methods: ["get"] },
  ]);
});

test("app-wide CORS defers storefront requests to the storefront origin policy", () => {
  let nextCalled = false;
  apiCors({ path: "/api/v1/public/products", method: "OPTIONS" }, {}, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);

  nextCalled = false;
  const response = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    getHeader(name) { return this.headers[name]; },
    end() { this.ended = true; },
  };
  apiCors({ path: "/api/v1/publicity", method: "OPTIONS", headers: {} }, response, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(response.ended, true);
});

test("product detail queries select active public relations and approved fields", async () => {
  const originalProductFindOne = db.Product.findOne;
  try {
    db.Product.findOne = async (options) => {
      assert.deepEqual(options.where, { slug: "laptop-7", isActive: true });
      assert.deepEqual(options.attributes, [
        "id", "slug", "productName", "description", "image", "price",
      ]);
      const variants = options.include.find((include) => include.as === "variants");
      const category = options.include.find((include) => include.as === "category");
      const brand = options.include.find((include) => include.as === "brand");
      const images = options.include.find((include) => include.as === "images");
      const specifications = options.include.find((include) => include.as === "laptopSpecification");
      assert.deepEqual(variants.where, { isActive: true });
      assert.deepEqual(variants.attributes, ["id", "variantName", "sku", "sellingPrice"]);
      assert.deepEqual(category.where, { isActive: true });
      assert.deepEqual(brand.where, { isActive: true });
      assert.deepEqual(images.attributes, ["imageUrl", "isPrimary"]);
      assert.deepEqual(specifications.attributes, [
        "processor", "generation", "ram", "storage", "gpu", "displaySize",
        "resolution", "refreshRate", "battery", "operatingSystem",
      ]);
      return { get: () => ({ id: 7, slug: "laptop-7", productName: "Laptop", price: "9.00" }) };
    };
    const detail = await websiteService.getProductBySlug("laptop-7");
    assert.equal(detail.name, "Laptop");
  } finally {
    db.Product.findOne = originalProductFindOne;
  }
});

test("storefront cache keys include normalized query dimensions and use a short TTL", async () => {
  const originalReady = Object.getOwnPropertyDescriptor(redis, "isReady");
  const originalSetEx = redis.setEx;
  const calls = [];
  try {
    Object.defineProperty(redis, "isReady", { configurable: true, value: true });
    redis.setEx = async (...args) => calls.push(args);
    await websiteCache.set("website:products:page=1", { items: [] });

    assert.deepEqual(calls, [[
      "website:products:page=1",
      60,
      JSON.stringify({ items: [] }),
    ]]);
    assert.equal(websiteCache.PRODUCT_PREFIX, "website:products:");
    assert.equal(websiteCache.CATEGORY_PREFIX, "website:categories:");
    assert.equal(websiteCache.BRAND_PREFIX, "website:brands:");
  } finally {
    redis.setEx = originalSetEx;
    if (originalReady) Object.defineProperty(redis, "isReady", originalReady);
    else delete redis.isReady;
  }
});

test("product, category, and brand cache clearers include storefront namespaces", async () => {
  const originalReady = Object.getOwnPropertyDescriptor(redis, "isReady");
  const originalKeys = redis.keys;
  const originalDel = redis.del;
  const scanned = [];
  const deleted = [];
  try {
    Object.defineProperty(redis, "isReady", { configurable: true, value: true });
    redis.keys = async (pattern) => { scanned.push(pattern); return [`${pattern}entry`]; };
    redis.del = async (keys) => { deleted.push(keys); return 1; };

    await productCache.clearProductCache();
    await categoryCache.clearCategoryCache();
    await brandCache.clearBrandCache();

    assert.ok(scanned.includes("website:products:*"));
    assert.ok(scanned.includes("website:categories:*"));
    assert.ok(scanned.includes("website:brands:*"));
    assert.ok(deleted.some((keys) => Array.isArray(keys) && keys[0] === "website:products:*entry"));
    assert.ok(deleted.some((keys) => Array.isArray(keys) && keys[0] === "website:categories:*entry"));
    assert.ok(deleted.some((keys) => Array.isArray(keys) && keys[0] === "website:brands:*entry"));
  } finally {
    redis.keys = originalKeys;
    redis.del = originalDel;
    if (originalReady) Object.defineProperty(redis, "isReady", originalReady);
    else delete redis.isReady;
  }
});

test("inventory-dependent catalog results bypass storefront caching", async () => {
  const originalProductFindAndCountAll = db.Product.findAndCountAll;
  const originalGetInStockIds = inventoryService.getPublicInStockProductIds;
  const originalCacheGet = websiteCache.get;
  const originalCacheSet = websiteCache.set;
  const previousWarehouseIds = process.env.STOREFRONT_WAREHOUSE_IDS;
  let cacheCalls = 0;
  try {
    process.env.STOREFRONT_WAREHOUSE_IDS = "12";
    websiteCache.get = async () => { cacheCalls += 1; return null; };
    websiteCache.set = async () => { cacheCalls += 1; };
    inventoryService.getPublicInStockProductIds = async () => [7];
    db.Product.findAndCountAll = async (options) => {
      assert.deepEqual(options.where.id[Op.in], [7]);
      return { count: 0, rows: [] };
    };

    await websiteService.listProducts({ inStockOnly: "true" });
    assert.equal(cacheCalls, 0);
  } finally {
    db.Product.findAndCountAll = originalProductFindAndCountAll;
    inventoryService.getPublicInStockProductIds = originalGetInStockIds;
    websiteCache.get = originalCacheGet;
    websiteCache.set = originalCacheSet;
    if (previousWarehouseIds === undefined) delete process.env.STOREFRONT_WAREHOUSE_IDS;
    else process.env.STOREFRONT_WAREHOUSE_IDS = previousWarehouseIds;
  }
});

test("laptop specification mutations clear cached public product details", async () => {
  const originalCreate = db.LaptopSpecification.create;
  const originalFindByPk = db.LaptopSpecification.findByPk;
  const originalDel = redis.del;
  const originalClearProductCache = productCache.clearProductCache;
  let productCacheClears = 0;
  const response = () => ({
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  });

  try {
    redis.del = async () => 1;
    productCache.clearProductCache = async () => { productCacheClears += 1; };
    db.LaptopSpecification.create = async (data) => data;
    const created = response();
    await laptopSpecificationController.createLaptopSpecification({ body: {} }, created);
    assert.equal(created.statusCode, 201);

    db.LaptopSpecification.findByPk = async () => ({
      async save() {},
      async destroy() {},
    });
    const updated = response();
    await laptopSpecificationController.updateLaptopSpecification(
      { params: { id: "1" }, body: { ram: "16 GB" } },
      updated,
    );
    assert.equal(updated.statusCode, 200);

    const deleted = response();
    await laptopSpecificationController.deleteLaptopSpecification(
      { params: { id: "1" } },
      deleted,
    );
    assert.equal(deleted.statusCode, 200);
    assert.equal(productCacheClears, 3);
  } finally {
    db.LaptopSpecification.create = originalCreate;
    db.LaptopSpecification.findByPk = originalFindByPk;
    redis.del = originalDel;
    productCache.clearProductCache = originalClearProductCache;
  }
});

test("storefront rate limiter fails closed when Redis is unavailable or errors", async () => {
  const originalReady = Object.getOwnPropertyDescriptor(redis, "isReady");
  const originalEval = redis.eval;
  const makeResponse = () => ({
    statusCode: 200,
    headers: {},
    set(name, value) { this.headers[name] = value; return this; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  });

  try {
    Object.defineProperty(redis, "isReady", { configurable: true, value: false });
    let response = makeResponse();
    let nextCalled = false;
    await websiteRateLimit({ method: "GET", query: {}, ip: "127.0.0.1" }, response, () => { nextCalled = true; });
    assert.equal(response.statusCode, 503);
    assert.equal(nextCalled, false);

    Object.defineProperty(redis, "isReady", { configurable: true, value: true });
    redis.eval = async () => { throw new Error("Redis unavailable"); };
    response = makeResponse();
    await websiteRateLimit({ method: "GET", query: {}, ip: "127.0.0.1" }, response, () => { nextCalled = true; });
    assert.equal(response.statusCode, 503);
    assert.equal(nextCalled, false);

    redis.eval = async (_script, options) => {
      assert.match(_script, /INCR/);
      assert.equal(options.arguments[0], "61");
      return 31;
    };
    response = makeResponse();
    await websiteRateLimit(
      { method: "GET", query: { q: "laptop" }, ip: "127.0.0.1" },
      response,
      () => { nextCalled = true; },
    );
    assert.equal(response.statusCode, 429);
    assert.equal(response.headers["RateLimit-Limit"], "30");
    assert.equal(response.headers["RateLimit-Remaining"], "0");
    assert.ok(response.headers["Retry-After"]);
    assert.equal(nextCalled, false);
  } finally {
    redis.eval = originalEval;
    if (originalReady) Object.defineProperty(redis, "isReady", originalReady);
    else delete redis.isReady;
  }
});

test("registered storefront HTTP routes return the documented API envelopes", async () => {
  const methods = [
    "listProducts",
    "listCategoryProducts",
    "getProductBySlug",
    "getProductAvailability",
    "listCategories",
    "listBrands",
  ];
  const originals = Object.fromEntries(methods.map((method) => [method, websiteService[method]]));
  const originalReady = Object.getOwnPropertyDescriptor(redis, "isReady");
  const originalEval = redis.eval;
  let rateCount = 0;

  websiteService.listProducts = async (query) => {
    assert.deepEqual({ ...query }, {
      q: "mouse", page: "2", limit: "3", categoryId: "4", brandId: "5", sort: "price_asc",
    });
    return {
      items: [{ id: 9, slug: "mouse", name: "Mouse", price: "12.00", category: null, brand: null }],
      pagination: { current_page: 2, per_page: 3, total: 4, total_pages: 2 },
    };
  };
  websiteService.getProductBySlug = async (slug) => ({
    id: 9,
    slug,
    name: "Mouse",
    price: "12.00",
    images: [],
    variants: [{ id: 10, name: "Black", sku: "MOUSE-BLK", sellingPrice: "12.00" }],
    specifications: {},
  });
  websiteService.getProductAvailability = async (slug, query) => ({
    productSlug: slug,
    ...(query.variantId ? { variantId: Number(query.variantId) } : {}),
    inStock: true,
  });
  websiteService.listCategories = async () => ({
    items: [{ id: 4, slug: "accessories", name: "Accessories", description: null, imageUrl: null }],
    pagination: { current_page: 1, per_page: 24, total: 1, total_pages: 1 },
  });
  websiteService.listCategoryProducts = async (slug) => ({
    items: [{ id: 9, slug: "mouse", name: "Mouse", price: "12.00", category: { id: 4, slug, name: "Accessories", description: null, imageUrl: null }, brand: null }],
    pagination: { current_page: 1, per_page: 24, total: 1, total_pages: 1 },
  });
  websiteService.listBrands = async () => ({
    items: [{ id: 5, slug: "acme", name: "Acme", logoUrl: null }],
    pagination: { current_page: 1, per_page: 24, total: 1, total_pages: 1 },
  });

  try {
    Object.defineProperty(redis, "isReady", { configurable: true, value: true });
    redis.eval = async () => ++rateCount;
    const app = express();
    app.use(apiCors);
    app.use("/api/v1/public", require("../src/routes/website"));
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}/api/v1/public`;

    try {
      const listingResponse = await fetch(`${baseUrl}/products?q=mouse&page=2&limit=3&categoryId=4&brandId=5&sort=price_asc`);
      assert.equal(listingResponse.status, 200);
      assert.deepEqual(await listingResponse.json(), {
        success: true,
        message: "Products retrieved successfully.",
        data: [{ id: 9, slug: "mouse", name: "Mouse", price: "12.00", category: null, brand: null }],
        pagination: { current_page: 2, per_page: 3, total: 4, total_pages: 2 },
      });

      const detailResponse = await fetch(`${baseUrl}/products/mouse`);
      assert.equal(detailResponse.status, 200);
      const detail = await detailResponse.json();
      assert.equal(detail.message, "Product retrieved successfully.");
      assert.deepEqual(detail.data.variants, [{ id: 10, name: "Black", sku: "MOUSE-BLK", sellingPrice: "12.00" }]);
      assert.equal(JSON.stringify(detail).includes("costPrice"), false);

      const availabilityResponse = await fetch(`${baseUrl}/products/mouse/availability?variantId=10`);
      assert.deepEqual(await availabilityResponse.json(), {
        success: true,
        message: "Product availability retrieved successfully.",
        data: { productSlug: "mouse", variantId: 10, inStock: true },
      });

      const categoriesResponse = await fetch(`${baseUrl}/categories`);
      assert.equal((await categoriesResponse.json()).data[0].slug, "accessories");

      const categoryProductsResponse = await fetch(`${baseUrl}/categories/accessories/products`);
      assert.equal((await categoryProductsResponse.json()).data[0].category.slug, "accessories");

      const brandsResponse = await fetch(`${baseUrl}/brands`);
      assert.equal((await brandsResponse.json()).data[0].slug, "acme");

      const preflight = await fetch(`${baseUrl}/products`, {
        method: "OPTIONS",
        headers: {
          Origin: "http://localhost:3000",
          "Access-Control-Request-Method": "GET",
        },
      });
      assert.equal(preflight.status, 204);
      assert.equal(preflight.headers.get("access-control-allow-origin"), "http://localhost:3000");
    } finally {
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
  } finally {
    for (const method of methods) websiteService[method] = originals[method];
    redis.eval = originalEval;
    if (originalReady) Object.defineProperty(redis, "isReady", originalReady);
    else delete redis.isReady;
  }
});
