const { CUSTOMER_ROLES, CUSTOMER_QUERY_DEFAULTS } = require('../constants/customer.constants');

function validateListCustomers(req, res, next) {
  const { page, limit, role, isActive, createdFrom, createdTo } = req.query;

  if (role && role !== CUSTOMER_ROLES.CUSTOMER) {
    return res.status(400).json({ message: 'Admin customer list only supports role=customer' });
  }

  if (isActive !== undefined && !['true', 'false'].includes(String(isActive))) {
    return res.status(400).json({ message: 'isActive must be true or false' });
  }

  if (createdFrom && Number.isNaN(Date.parse(createdFrom))) {
    return res.status(400).json({ message: 'createdFrom must be a valid date' });
  }

  if (createdTo && Number.isNaN(Date.parse(createdTo))) {
    return res.status(400).json({ message: 'createdTo must be a valid date' });
  }

  if (page !== undefined && (!Number.isInteger(Number(page)) || Number(page) < 1)) {
    return res.status(400).json({ message: 'page must be a positive integer' });
  }

  if (
    limit !== undefined &&
    (!Number.isInteger(Number(limit)) ||
      Number(limit) < 1 ||
      Number(limit) > CUSTOMER_QUERY_DEFAULTS.MAX_LIMIT)
  ) {
    return res.status(400).json({
      message: `limit must be an integer between 1 and ${CUSTOMER_QUERY_DEFAULTS.MAX_LIMIT}`,
    });
  }

  return next();
}

function validateCustomerId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: 'Invalid customer id' });
  }
  return next();
}

function validateActiveStatusUpdate(req, res, next) {
  const { isActive } = req.body || {};
  if (typeof isActive !== 'boolean') {
    return res.status(400).json({ message: 'isActive must be a boolean' });
  }
  return next();
}

module.exports = {
  validateListCustomers,
  validateCustomerId,
  validateActiveStatusUpdate,
};