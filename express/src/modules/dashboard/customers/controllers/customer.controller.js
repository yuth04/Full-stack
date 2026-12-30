"use strict";

const customerService = require("../services/customer.service");

async function list(req, res, next) {
  try {
    const result = await customerService.listCustomers(req.query);
    const lastPage = Math.max(Math.ceil(result.total / result.limit), 1);

    return res.status(200).json({
      data: result.items,
      pagination: {
        total: result.total,
        current_page: result.page,
        per_page: result.limit,
        last_page: lastPage,
        has_next_page: result.page < lastPage,
        has_previous_page: result.page > 1,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
    try {
        const customer = await customerService.getCustomerById(Number(req.params.id));
        return res.status(200).json({ data: customer });
    } catch (err) {
        return next(err);
    }
}

async function updateActiveStatus(req, res, next) {
    try {
        const customer = await customerService.setCustomerActiveStatus(
            Number(req.params.id),
            req.body.isActive
        );
        return res.status(200).json({ data: customer });
    } catch (err) {
        return next(err);
    }
}

module.exports = {
    list,
    getById,
    updateActiveStatus,
};