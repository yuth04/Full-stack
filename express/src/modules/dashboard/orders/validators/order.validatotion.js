
"use strict";

const {
    PAYMENT_METHODS,
    PAYMENT_CURRENCIES,
} = require("../constants/order.constants");

const fail = (message, statusCode = 400) => {
    throw Object.assign(new Error(message), { statusCode });
};

const parseId = (value, label) => {
    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        fail(`${label} must be a positive integer.`);
    }

    return parsed;
};

const parseMoneyCents = (
    value,
    label,
    { allowZero = true } = {},
) => {
    const parsed = Number(value);

    if (
        !Number.isFinite(parsed) ||
        parsed < 0 ||
        (!allowZero && parsed === 0) ||
        Math.round(parsed * 100) / 100 !== parsed
    ) {
        fail(
            `${label} must be a valid ${
                allowZero ? "non-negative" : "positive"
            } amount with at most two decimal places.`,
        );
    }

    return Math.round(parsed * 100);
};

const centsToDecimal = (cents) => (cents / 100).toFixed(2);

const requireIdempotencyKey = (value) => {
    const key = String(value || "").trim();

    if (!key || key.length > 150) {
        fail("A valid Idempotency-Key header is required.");
    }

    return key;
};

const getPagination = ({ page = 1, limit = 20 }) => {
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    if (!Number.isSafeInteger(parsedPage) || parsedPage <= 0) {
        fail("Page must be a positive integer.");
    }

    if (!Number.isSafeInteger(parsedLimit) || parsedLimit <= 0) {
        fail("Limit must be a positive integer.");
    }

    return {
        page: parsedPage,
        limit: Math.min(parsedLimit, 100),
    };
};

const validatePaymentInput = (payment) => {
    if (!payment || typeof payment !== "object" || Array.isArray(payment)) {
        fail("Each payment must be an object.");
    }

    if (!PAYMENT_METHODS.includes(payment.paymentMethod)) {
        fail("Unsupported payment method.");
    }

    if (!PAYMENT_CURRENCIES.includes(payment.currency)) {
        fail("Payment currency must be USD or KHR.");
    }

    const amountCents = parseMoneyCents(
        payment.amount,
        "Payment amount",
        { allowZero: false },
    );

    const exchangeRate =
        payment.currency === "KHR"
            ? Number(payment.exchangeRate)
            : null;

    if (
        payment.currency === "KHR" &&
        (!Number.isFinite(exchangeRate) || exchangeRate <= 0)
    ) {
        fail("KHR payments require a positive KHR-per-USD exchange rate.");
    }

    let cashTendered = null;
    let changeAmount = 0;

    if (payment.paymentMethod === "cash") {
        cashTendered = parseMoneyCents(
            payment.cashTendered,
            "Cash tender",
            { allowZero: false },
        );

        if (cashTendered < amountCents) {
            fail("Cash tender must be at least the payment amount.");
        }

        changeAmount = cashTendered - amountCents;
    } else if (
        payment.cashTendered !== undefined &&
        payment.cashTendered !== null
    ) {
        fail("Cash tender is only allowed for cash payments.");
    }

    const amount = centsToDecimal(amountCents);

    const amountUsdCents =
        payment.currency === "USD"
            ? amountCents
            : Math.round(amountCents / exchangeRate);

    return {
        paymentMethod: payment.paymentMethod,
        amount,
        amountUsdCents,
        currency: payment.currency,
        exchangeRate,
        cashTendered:
            cashTendered === null
                ? null
                : centsToDecimal(cashTendered),
        changeAmount: centsToDecimal(changeAmount),
        referenceNumber:
            String(payment.referenceNumber || "").trim() || null,
        notes: String(payment.notes || "").trim() || null,
        status:
            payment.paymentMethod === "cash"
                ? "completed"
                : "pending",
        paidAt:
            payment.paymentMethod === "cash"
                ? new Date()
                : null,
    };
};

module.exports = {
    centsToDecimal,
    fail,
    getPagination,
    parseId,
    parseMoneyCents,
    requireIdempotencyKey,
    validatePaymentInput,
};
