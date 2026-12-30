
"use strict";

const ORDER_TYPES = Object.freeze({
    POS: "pos",
    ONLINE: "online",
});

const ORDER_STATUSES = Object.freeze({
    PENDING: "pending",
    PROCESSING: "processing",
    COMPLETED: "completed",
    CANCELLED: "cancelled",
});

const PAYMENT_STATUSES = Object.freeze({
    UNPAID: "unpaid",
    PARTIALLY_PAID: "partially_paid",
    PAID: "paid",
    REFUNDED: "refunded",
    PARTIALLY_REFUNDED: "partially_refunded",
});

const PAYMENT_METHODS = Object.freeze([
    "cash",
    "qr",
    "bank_transfer",
    "card",
    "other",
]);

const PAYMENT_CURRENCIES = Object.freeze([
    "USD",
    "KHR",
]);

const PAYMENT_TYPES = Object.freeze({
    PAYMENT: "payment",
    REFUND: "refund",
});

module.exports = {
    ORDER_TYPES,
    ORDER_STATUSES,
    PAYMENT_STATUSES,
    PAYMENT_METHODS,
    PAYMENT_CURRENCIES,
    PAYMENT_TYPES,
};
