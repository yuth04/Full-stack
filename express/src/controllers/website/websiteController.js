"use strict";

const websiteService = require("../../services/website/websiteService");

const createHandler = (action, successMessage, errorMessage) =>
  async (req, res) => {
    try {
      const result = await action(req);
      return res.status(200).json({
        success: true,
        message: successMessage,
        ...(result && Object.prototype.hasOwnProperty.call(result, "items")
          ? { data: result.items, pagination: result.pagination }
          : { data: result }),
      });
    } catch (error) {
      const status = Number.isInteger(error.statusCode)
        ? error.statusCode
        : 500;
      if (status >= 500) console.error(errorMessage, error);
      return res.status(status).json({
        success: false,
        message: status < 500 ? error.message : errorMessage,
      });
    }
  };

module.exports = {
  listProducts: createHandler(
    (req) => websiteService.listProducts(req.query),
    "Products retrieved successfully.",
    "Unable to retrieve products.",
  ),
  listCategories: createHandler(
    (req) => websiteService.listCategories(req.query),
    "Categories retrieved successfully.",
    "Unable to retrieve categories.",
  ),
  listBrands: createHandler(
    (req) => websiteService.listBrands(req.query),
    "Brands retrieved successfully.",
    "Unable to retrieve brands.",
  ),
  listCategoryProducts: createHandler(
    (req) => websiteService.listCategoryProducts(req.params.slug, req.query),
    "Category products retrieved successfully.",
    "Unable to retrieve category products.",
  ),
  getProductBySlug: createHandler(
    (req) => websiteService.getProductBySlug(req.params.slug),
    "Product retrieved successfully.",
    "Unable to retrieve product.",
  ),
  getProductAvailability: createHandler(
    (req) => websiteService.getProductAvailability(req.params.slug, req.query),
    "Product availability retrieved successfully.",
    "Unable to retrieve product availability.",
  ),
};