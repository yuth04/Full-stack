"use strict";

const { User, Role } = require("../../../../../models");
const CustomerRepository = require("../repositories/customer.repository");
const { CUSTOMER_QUERY_DEFAULTS } = require("../constants/customer.constants");

const customerRepository = new CustomerRepository({ User, Role });

async function listCustomers(query = {}) {
    const page = Math.max(Number(query.page) || CUSTOMER_QUERY_DEFAULTS.PAGE, 1);
    const rawLimit = Number(query.limit) || CUSTOMER_QUERY_DEFAULTS.LIMIT;
    const limit = Math.min(Math.max(rawLimit, 1), CUSTOMER_QUERY_DEFAULTS.MAX_LIMIT);

    let isActive;
    if (query.isActive === "true" || query.isActive === true) isActive = true;
    else if (query.isActive === "false" || query.isActive === false) isActive = false;

    const result = await customerRepository.findCustomers({
        page,
        limit,
        search: query.search ? String(query.search).trim() : "",
        isActive,
        createdFrom: query.createdFrom || null,
        createdTo: query.createdTo || null,
    });

    return result;
}

async function getCustomerById(id) {
    const customer = await customerRepository.findCustomerById(id);
    if (!customer) {
        const error = new Error("Customer not found.");
        error.statusCode = 404;
        throw error;
    }
    return customer;
}

async function setCustomerActiveStatus(id, isActive) {
    const updated = await customerRepository.updateCustomerActiveStatus(id, isActive);
    if (!updated) {
        const error = new Error("Customer not found.");
        error.statusCode = 404;
        throw error;
    }
    return updated;
}

module.exports = {
    listCustomers,
    getCustomerById,
    setCustomerActiveStatus,
};