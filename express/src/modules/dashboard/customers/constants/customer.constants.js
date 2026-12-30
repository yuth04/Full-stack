const CUSTOMER_ROLES = Object.freeze({
  CUSTOMER: 'customer',
});

const ADMIN_ROLES = Object.freeze({
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
});

const CUSTOMER_QUERY_DEFAULTS = Object.freeze({
  PAGE: 1,
  LIMIT: 20,
  MAX_LIMIT: 100,
});

module.exports = {
  CUSTOMER_ROLES,
  ADMIN_ROLES,
  CUSTOMER_QUERY_DEFAULTS,
};