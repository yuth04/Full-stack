"use strict";

const crypto = require("node:crypto");
const { Op } = require("sequelize");
const db = require("../../../../../models");
const inventoryService = require("../../inventory/services/inventory.service");

const {
  sequelize,
  Order,
  OrderAddress,
  OrderItem,
  OrderTotal,
  Payment,
  Product,
  ProductVariant,
  Role,
  User,
  Warehouse,
  InventoryTransaction,
} = db;

const ORDER_INCLUDE = [
  { model: User, as: "customer", attributes: ["id", "firstName", "lastName", "email"], required: false },
  { model: User, as: "cashier", attributes: ["id", "firstName", "lastName", "email"], required: false },
  { model: Warehouse, as: "warehouse", attributes: ["id", "code", "name"], required: false },
  {
    model: OrderItem,
    as: "items",
    include: [
      { model: Product, as: "product", attributes: ["id", "productName"], required: false },
      { model: ProductVariant, as: "variant", attributes: ["id", "variantName", "sku"], required: false },
    ],
  },
  { model: OrderAddress, as: "addresses" },
  { model: OrderTotal, as: "totals" },
  {
    model: Payment,
    as: "payments",
    include: [{
      model: User,
      as: "receiver",
      attributes: ["id", "firstName", "lastName", "email"],
      required: false,
    }],
  },
];

// ─── Helpers ────────────────────────────────────────────────────────────────

const fail = (message, statusCode = 400) =>
  Object.assign(new Error(message), { statusCode });

const parseId = (value, label) => {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw fail(`${label} must be a positive integer.`);
  }
  return parsed;
};

const parseMoneyCents = (value, label, { allowZero = true } = {}) => {
  const parsed = Number(value);
  if (
    !Number.isFinite(parsed) ||
    parsed < 0 ||
    (!allowZero && parsed === 0) ||
    Math.round(parsed * 100) / 100 !== parsed
  ) {
    throw fail(
      `${label} must be a valid ${allowZero ? "non-negative" : "positive"} amount with at most two decimal places.`,
    );
  }
  return Math.round(parsed * 100);
};

const centsToDecimal = (cents) => (cents / 100).toFixed(2);

const paymentUsdCents = (payment) => {
  const amountCents = parseMoneyCents(payment.amount, "Payment amount", {
    allowZero: false,
  });
  if (payment.currency === "USD") return amountCents;
  const rate = Number(payment.exchangeRate);
  if (!Number.isFinite(rate) || rate <= 0) {
    throw fail("KHR payments require a positive KHR-per-USD exchange rate.");
  }
  return Math.round(amountCents / rate);
};

const validatePaymentInput = (payment) => {
  if (!payment || typeof payment !== "object") {
    throw fail("Each payment must be an object.");
  }
  const methods = ["cash", "qr", "bank_transfer", "card", "other"];
  if (!methods.includes(payment.paymentMethod)) {
    throw fail("Unsupported payment method.");
  }
  if (!["USD", "KHR"].includes(payment.currency)) {
    throw fail("Payment currency must be USD or KHR.");
  }
  const amountCents = parseMoneyCents(payment.amount, "Payment amount", {
    allowZero: false,
  });
  const exchangeRate =
    payment.currency === "KHR" ? Number(payment.exchangeRate) : null;
  if (
    payment.currency === "KHR" &&
    (!Number.isFinite(exchangeRate) || exchangeRate <= 0)
  ) {
    throw fail("KHR payments require a positive KHR-per-USD exchange rate.");
  }

  let cashTendered = null;
  let changeAmount = 0;
  if (payment.paymentMethod === "cash") {
    cashTendered = parseMoneyCents(payment.cashTendered, "Cash tender", {
      allowZero: false,
    });
    if (cashTendered < amountCents) {
      throw fail("Cash tender must be at least the payment amount.");
    }
    changeAmount = cashTendered - amountCents;
  } else if (payment.cashTendered !== undefined && payment.cashTendered !== null) {
    throw fail("Cash tender is only allowed for cash payments.");
  }

  return {
    paymentMethod: payment.paymentMethod,
    amount: centsToDecimal(amountCents),
    amountUsdCents: paymentUsdCents({
      amount: centsToDecimal(amountCents),
      currency: payment.currency,
      exchangeRate,
    }),
    currency: payment.currency,
    exchangeRate: exchangeRate === null ? null : exchangeRate,
    cashTendered: cashTendered === null ? null : centsToDecimal(cashTendered),
    changeAmount: centsToDecimal(changeAmount),
    referenceNumber: String(payment.referenceNumber || "").trim() || null,
    notes: String(payment.notes || "").trim() || null,
    status: payment.paymentMethod === "cash" ? "completed" : "pending",
    paidAt: payment.paymentMethod === "cash" ? new Date() : null,
  };
};

const requireIdempotencyKey = (value) => {
  const key = String(value || "").trim();
  if (!key || key.length > 150) {
    throw fail("A valid Idempotency-Key header is required.");
  }
  return key;
};

const lockIdempotencyKey = async (key, transaction) => {
  await sequelize.query(
    "SELECT pg_advisory_xact_lock(hashtext(:key))",
    { replacements: { key }, transaction },
  );
};

const getOrderWithDetails = (id, transaction, includePayments = true) =>
  Order.findByPk(id, {
    ...(transaction ? { transaction } : {}),
    include: includePayments
      ? ORDER_INCLUDE
      : ORDER_INCLUDE.filter((include) => include.as !== "payments"),
  });

const calculateCompletedPayments = (payments) =>
  payments.reduce((total, payment) => {
    if (payment.status !== "completed") return total;
    const value = paymentUsdCents(payment);
    return total + (payment.paymentType === "refund" ? -value : value);
  }, 0);

const getPaymentStatus = (totalCents, paidCents) => {
  if (paidCents <= 0) return "unpaid";
  if (paidCents >= totalCents) return "paid";
  return "partially_paid";
};

const normalizeItems = (rawItems) => {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 100) {
    throw fail("An order must contain between 1 and 100 items.");
  }
  if (rawItems.some((item) => Number(item?.taxAmount ?? 0) !== 0)) {
    throw fail("Tax amounts are not configurable for POS orders.");
  }
  const byPosition = new Map();
  for (const rawItem of rawItems) {
    const productId = parseId(rawItem?.productId, "Product ID");
    const variantId =
      rawItem?.variantId == null ? null : parseId(rawItem.variantId, "Variant ID");
    const quantity = Number(rawItem?.quantity);
    if (!Number.isSafeInteger(quantity) || quantity <= 0 || quantity > 10000) {
      throw fail("Item quantity must be an integer from 1 to 10000.");
    }
    const key = `${productId}:${variantId ?? "product"}`;
    const existing = byPosition.get(key);
    if (existing) {
      existing.quantity += quantity;
      if (existing.quantity > 10000) {
        throw fail("Combined item quantity cannot exceed 10000.");
      }
      if (rawItem.discountAmount !== undefined) {
        existing.discountCents += parseMoneyCents(rawItem.discountAmount, "Discount");
      }
      continue;
    }
    byPosition.set(key, {
      productId,
      variantId,
      quantity,
      discountCents:
        rawItem.discountAmount === undefined
          ? 0
          : parseMoneyCents(rawItem.discountAmount, "Discount"),
    });
  }
  return [...byPosition.values()].sort(
    (a, b) => a.productId - b.productId || (a.variantId ?? 0) - (b.variantId ?? 0),
  );
};

const resolveItemsWithStock = async (requestItems, { permissions, transaction }) => {
  const normalizedItems = [];
  for (const line of requestItems) {
    const product = await Product.findByPk(line.productId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!product || !product.isActive) {
      throw fail(`Product ${line.productId} is unavailable.`, 409);
    }
    const variantCount = await ProductVariant.count({
      where: { productId: line.productId },
      transaction,
    });
    let variant = null;
    if (line.variantId !== null) {
      variant = await ProductVariant.findOne({
        where: { id: line.variantId, productId: line.productId, isActive: true },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!variant) {
        throw fail("Variant does not belong to the product or is inactive.", 409);
      }
    } else if (variantCount > 0) {
      throw fail("Select an active variant for this product.", 400);
    }
    if (line.discountCents > 0 && !permissions.includes("order.discount.apply")) {
      throw fail("You do not have permission to apply order discounts.", 403);
    }
    const priceCents = parseMoneyCents(
      variant ? variant.sellingPrice : product.price,
      "Current selling price",
      { allowZero: false },
    );
    const subtotalCents = priceCents * line.quantity;
    if (line.discountCents > subtotalCents) {
      throw fail("Discount cannot exceed the item subtotal.");
    }
    normalizedItems.push({
      ...line,
      product,
      variant,
      priceCents,
      subtotalCents,
      totalCents: subtotalCents - line.discountCents,
    });
  }
  return normalizedItems;
};

const persistOrderRecords = async ({
  order,
  normalizedItems,
  subtotalCents,
  discountCents,
  totalCents,
  transaction,
}) => {
  for (const item of normalizedItems) {
    await OrderItem.create({
      orderId: order.id,
      productId: item.productId,
      variantId: item.variantId,
      productName: item.product.productName,
      sku: item.variant?.sku || null,
      variantName: item.variant?.variantName || null,
      unitPrice: centsToDecimal(item.priceCents),
      quantity: item.quantity,
      discountAmount: centsToDecimal(item.discountCents),
      taxAmount: "0.00",
      subtotal: centsToDecimal(item.subtotalCents),
      total: centsToDecimal(item.totalCents),
    }, { transaction });

    await OrderTotal.create({
      orderId: order.id,
      subtotal: centsToDecimal(subtotalCents),
      discountAmount: centsToDecimal(discountCents),
      taxAmount: "0.00",
      shippingFee: "0.00",
      totalAmount: centsToDecimal(totalCents),
      currency: "USD",
    }, { transaction });
  }
};

const deductStockForItems = async ({
  order,
  normalizedItems,
  warehouseId,
  locationId,
  performedById,
  transaction,
}) => {
  for (const [index, item] of normalizedItems.entries()) {
    const result = await inventoryService.deductStock({
      productId: item.productId,
      variantId: item.variantId,
      warehouseId,
      locationId,
      quantity: item.quantity,
      unitCost: item.variant?.costPrice ?? 0,
      performedById,
      movementType: "SALE",
      transactionType: "SALE_DEDUCTION",
      referenceNumber: `${order.orderNumber}-${index + 1}`,
      idempotencyKey: `order:${order.id}:${item.productId}:${item.variantId ?? "product"}`,
      sourceType: "Order",
      sourceId: order.id,
      notes: `${order.orderType === "online" ? "Online" : "POS"} order ${order.orderNumber}`,
      transaction,
    });
    if (result.duplicate) {
      throw fail("Inventory deduction already exists for a new order.", 409);
    }
  }
};

// ─── 1. Walk-in POS order ───────────────────────────────────────────────────

const createWalkInOrder = async ({
  idempotencyKey: rawKey,
  warehouseId: rawWarehouseId,
  locationId: rawLocationId,
  customerId: rawCustomerId,
  items: rawItems,
  payments: rawPayments,
  notes,
  performedById: rawPerformedById,
  permissions = [],
}) => {
  // Walk-in only: reject any customer
  if (rawCustomerId !== undefined && rawCustomerId !== null) {
    throw fail("Walk-in orders do not accept a customer.", 400);
  }
  const customerId = null;

  const idempotencyKey = requireIdempotencyKey(rawKey);
  const warehouseId = parseId(rawWarehouseId, "Warehouse ID");
  const locationId =
    rawLocationId == null ? null : parseId(rawLocationId, "Location ID");
  const performedById = parseId(rawPerformedById, "Cashier ID");

  if (!Array.isArray(rawPayments) || rawPayments.length === 0 || rawPayments.length > 10) {
    throw fail("Provide between 1 and 10 payments for checkout.");
  }

  const requestItems = normalizeItems(rawItems);
  const payments = rawPayments.map(validatePaymentInput);
  const normalizedNotes = String(notes || "").trim() || null;
  const idempotencyHash = crypto.createHash("sha256").update(JSON.stringify({
    warehouseId,
    locationId,
    customerId,
    items: requestItems,
    payments: payments.map((p) => ({
      paymentMethod: p.paymentMethod,
      amount: p.amount,
      currency: p.currency,
      exchangeRate: p.exchangeRate,
      cashTendered: p.cashTendered,
      referenceNumber: p.referenceNumber,
      notes: p.notes,
    })),
    notes: normalizedNotes,
  })).digest("hex");

  return sequelize.transaction(async (transaction) => {
    await lockIdempotencyKey(`pos-checkout:${idempotencyKey}`, transaction);

    const existing = await Order.findOne({
      where: { idempotencyKey },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (existing) {
      if (existing.idempotencyHash !== idempotencyHash) {
        throw fail(
          "Idempotency key was already used for a different checkout request.",
          409,
        );
      }
      return {
        duplicate: true,
        order: await getOrderWithDetails(existing.id, transaction),
      };
    }

    const warehouse = await Warehouse.findOne({
      where: { id: warehouseId, isActive: true },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!warehouse) throw fail("Active warehouse not found.", 404);

    const normalizedItems = await resolveItemsWithStock(requestItems, {
      permissions,
      transaction,
    });

    const subtotalCents = normalizedItems.reduce((s, i) => s + i.subtotalCents, 0);
    const discountCents = normalizedItems.reduce((s, i) => s + i.discountCents, 0);
    const totalCents = subtotalCents - discountCents;
    if (totalCents <= 0) throw fail("Order total must be greater than zero.");

    const submittedPaymentCents = payments.reduce(
      (s, p) => s + p.amountUsdCents,
      0,
    );
    if (submittedPaymentCents > totalCents) {
      throw fail("Payment amounts cannot exceed the order total.");
    }

    const orderNumber = `POS-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    const order = await Order.create({
      orderNumber,
      idempotencyKey,
      idempotencyHash,
      customerId, // null
      cashierId: performedById,
      warehouseId,
      orderType: "pos",
      status: "pending",
      paymentStatus: "unpaid",
      notes: normalizedNotes,
    }, { transaction });

    for (const item of normalizedItems) {
      await OrderItem.create({
        orderId: order.id,
        productId: item.productId,
        variantId: item.variantId,
        productName: item.product.productName,
        sku: item.variant?.sku || null,
        variantName: item.variant?.variantName || null,
        unitPrice: centsToDecimal(item.priceCents),
        quantity: item.quantity,
        discountAmount: centsToDecimal(item.discountCents),
        taxAmount: "0.00",
        subtotal: centsToDecimal(item.subtotalCents),
        total: centsToDecimal(item.totalCents),
      }, { transaction });
    }

    await OrderTotal.create({
      orderId: order.id,
      subtotal: centsToDecimal(subtotalCents),
      discountAmount: centsToDecimal(discountCents),
      taxAmount: "0.00",
      shippingFee: "0.00",
      totalAmount: centsToDecimal(totalCents),
      currency: "USD",
    }, { transaction });

    for (const [index, payment] of payments.entries()) {
      const paymentIdempotencyKey = crypto
        .createHash("sha256")
        .update(`${idempotencyKey}:payment:${index}`)
        .digest("hex");
      await Payment.create({
        orderId: order.id,
        receivedBy: performedById,
        paymentMethod: payment.paymentMethod,
        amount: payment.amount,
        currency: payment.currency,
        exchangeRate: payment.exchangeRate,
        idempotencyKey: paymentIdempotencyKey,
        cashTendered: payment.cashTendered,
        changeAmount: payment.changeAmount,
        referenceNumber: payment.referenceNumber,
        status: payment.status,
        paidAt: payment.paidAt,
        notes: payment.notes,
      }, { transaction });
    }

    await deductStockForItems({
      order,
      normalizedItems,
      warehouseId,
      locationId,
      performedById,
      transaction,
    });

    const completedPaymentCents = payments
      .filter((p) => p.status === "completed")
      .reduce((s, p) => s + p.amountUsdCents, 0);
    const paymentStatus = getPaymentStatus(totalCents, completedPaymentCents);

    await order.update({
      paymentStatus,
      status: paymentStatus === "paid" ? "completed" : "pending",
    }, { transaction });

    return {
      duplicate: false,
      order: await getOrderWithDetails(order.id, transaction),
    };
  });
};

// ─── 2. Online COD order ────────────────────────────────────────────────────

const createOnlineOrder = async ({
  idempotencyKey: rawKey,
  warehouseId: rawWarehouseId,
  customerId: rawCustomerId,
  items: rawItems,
  shippingAddress,
  notes,
  performedById: rawPerformedById,
  permissions = [],
}) => {
  const idempotencyKey = requireIdempotencyKey(rawKey);
  const warehouseId = parseId(rawWarehouseId, "Warehouse ID");
  const customerId = parseId(rawCustomerId, "Customer ID");
  const performedById = parseId(rawPerformedById, "User ID");

  // Customer must exist and be active
  const customer = await User.findOne({
    where: { id: customerId, isActive: true },
    include: [{
      model: Role,
      as: "role",
      where: { name: "customer", isActive: true },
      attributes: ["id"],
      required: true,
    }],
  });
  if (!customer) throw fail("Active customer not found.", 404);

  // Validate address for COD delivery
  if (!shippingAddress || typeof shippingAddress !== "object") {
    throw fail("Shipping address is required for online COD orders.");
  }
  const requiredAddressFields = ["recipientName", "phone", "line1", "city"];
  for (const field of requiredAddressFields) {
    if (!String(shippingAddress[field] || "").trim()) {
      throw fail(`Shipping address requires ${field}.`);
    }
  }

  const requestItems = normalizeItems(rawItems);
  const normalizedNotes = String(notes || "").trim() || null;
  const idempotencyHash = crypto.createHash("sha256").update(JSON.stringify({
    warehouseId,
    customerId,
    items: requestItems,
    shippingAddress,
    notes: normalizedNotes,
  })).digest("hex");

  return sequelize.transaction(async (transaction) => {
    await lockIdempotencyKey(`online-checkout:${idempotencyKey}`, transaction);

    const existing = await Order.findOne({
      where: { idempotencyKey },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (existing) {
      if (existing.idempotencyHash !== idempotencyHash) {
        throw fail(
          "Idempotency key was already used for a different checkout request.",
          409,
        );
      }
      return {
        duplicate: true,
        order: await getOrderWithDetails(existing.id, transaction),
      };
    }

    const warehouse = await Warehouse.findOne({
      where: { id: warehouseId, isActive: true },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!warehouse) throw fail("Active warehouse not found.", 404);

    // Online orders do not allow discounts without permission; typically none
    const normalizedItems = await resolveItemsWithStock(requestItems, {
      permissions,
      transaction,
    });

    const subtotalCents = normalizedItems.reduce((s, i) => s + i.subtotalCents, 0);
    const discountCents = normalizedItems.reduce((s, i) => s + i.discountCents, 0);
    const totalCents = subtotalCents - discountCents;
    if (totalCents <= 0) throw fail("Order total must be greater than zero.");

    const orderNumber = `ONL-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

    const order = await Order.create({
      orderNumber,
      idempotencyKey,
      idempotencyHash,
      customerId,
      cashierId: null, // online, not cashier-created
      warehouseId,
      orderType: "online",
      status: "pending",
      paymentStatus: "unpaid",
      notes: normalizedNotes,
    }, { transaction });

    // Save shipping address
    await OrderAddress.create({
      orderId: order.id,
      type: "shipping",
      recipientName: String(shippingAddress.recipientName).trim(),
      phone: String(shippingAddress.phone).trim(),
      line1: String(shippingAddress.line1).trim(),
      line2: String(shippingAddress.line2 || "").trim() || null,
      city: String(shippingAddress.city).trim(),
      state: String(shippingAddress.state || "").trim() || null,
      postalCode: String(shippingAddress.postalCode || "").trim() || null,
      country: String(shippingAddress.country || "").trim() || null,
    }, { transaction });

    for (const item of normalizedItems) {
      await OrderItem.create({
        orderId: order.id,
        productId: item.productId,
        variantId: item.variantId,
        productName: item.product.productName,
        sku: item.variant?.sku || null,
        variantName: item.variant?.variantName || null,
        unitPrice: centsToDecimal(item.priceCents),
        quantity: item.quantity,
        discountAmount: centsToDecimal(item.discountCents),
        taxAmount: "0.00",
        subtotal: centsToDecimal(item.subtotalCents),
        total: centsToDecimal(item.totalCents),
      }, { transaction });
    }

    await OrderTotal.create({
      orderId: order.id,
      subtotal: centsToDecimal(subtotalCents),
      discountAmount: centsToDecimal(discountCents),
      taxAmount: "0.00",
      shippingFee: "0.00",
      totalAmount: centsToDecimal(totalCents),
      currency: "USD",
    }, { transaction });

    // COD: create a pending cash payment record
    await Payment.create({
      orderId: order.id,
      receivedBy: performedById,
      paymentMethod: "cash",
      amount: centsToDecimal(totalCents),
      currency: "USD",
      exchangeRate: null,
      idempotencyKey: crypto
        .createHash("sha256")
        .update(`${idempotencyKey}:cod`)
        .digest("hex"),
      cashTendered: null,
      changeAmount: "0.00",
      referenceNumber: null,
      status: "pending", // collected on delivery
      paidAt: null,
      notes: "Cash on delivery",
    }, { transaction });

    // Deduct stock immediately so we don't oversell
    await deductStockForItems({
      order,
      normalizedItems,
      warehouseId,
      locationId: null,
      performedById,
      transaction,
    });

    return {
      duplicate: false,
      order: await getOrderWithDetails(order.id, transaction),
    };
  });
};

// ─── 3. List / Get / Payment confirm / Status updates ───────────────────────

const listOrders = async ({
  page = 1,
  limit = 20,
  search = "",
  orderType,
  status,
  paymentStatus,
  from,
  to,
}) => {
  const where = {};
  if (orderType) {
    if (!["pos", "online"].includes(orderType)) throw fail("Invalid order type.");
    where.orderType = orderType;
  }
  if (status) {
    if (!["pending", "processing", "completed", "cancelled"].includes(status)) {
      throw fail("Invalid order status.");
    }
    where.status = status;
  }
  if (paymentStatus) {
    if (
      !["unpaid", "partially_paid", "paid", "refunded", "partially_refunded"].includes(
        paymentStatus,
      )
    ) {
      throw fail("Invalid payment status.");
    }
    where.paymentStatus = paymentStatus;
  }
  const dateRange = {};
  if (from) {
    const parsedFrom = new Date(from);
    if (Number.isNaN(parsedFrom.getTime())) throw fail("Invalid start date.");
    dateRange[Op.gte] = parsedFrom;
  }
  if (to) {
    const parsedTo = new Date(to);
    if (Number.isNaN(parsedTo.getTime())) throw fail("Invalid end date.");
    dateRange[Op.lte] = parsedTo;
  }
  if (Object.keys(dateRange).length) where.createdAt = dateRange;
  if (from && to && new Date(from) > new Date(to)) {
    throw fail("Start date must not be after end date.");
  }
  const normalizedSearch = String(search).trim();
  if (normalizedSearch) {
    where[Op.or] = [
      { orderNumber: { [Op.iLike]: `%${normalizedSearch}%` } },
      { "$customer.firstName$": { [Op.iLike]: `%${normalizedSearch}%` } },
      { "$customer.lastName$": { [Op.iLike]: `%${normalizedSearch}%` } },
      { "$customer.email$": { [Op.iLike]: `%${normalizedSearch}%` } },
    ];
  }

  const { count, rows } = await Order.findAndCountAll({
    where,
    include: [
      { model: User, as: "customer", attributes: ["id", "firstName", "lastName", "email"], required: false },
      { model: User, as: "cashier", attributes: ["id", "firstName", "lastName", "email"], required: false },
      { model: OrderTotal, as: "totals", required: false },
    ],
    distinct: true,
    limit,
    offset: (page - 1) * limit,
    order: [["createdAt", "DESC"], ["id", "DESC"]],
  });
  return {
    data: rows,
    pagination: {
      total: count,
      current_page: page,
      per_page: limit,
      last_page: Math.max(Math.ceil(count / limit), 1),
      has_next_page: page * limit < count,
      has_previous_page: page > 1,
    },
  };
};

const getOrder = async (id, { includePayments = true } = {}) => {
  const order = await getOrderWithDetails(
    parseId(id, "Order ID"),
    undefined,
    includePayments,
  );
  if (!order) throw fail("Order not found.", 404);
  return order;
};

const recalculateOrderPaymentStatus = async (order, transaction) => {
  const total = await OrderTotal.findOne({
    where: { orderId: order.id },
    transaction,
  });
  const payments = await Payment.findAll({
    where: { orderId: order.id },
    transaction,
  });
  if (!total) throw fail("Order totals are missing.", 409);
  const paidCents = calculateCompletedPayments(payments);
  const totalCents = parseMoneyCents(total.totalAmount, "Order total", {
    allowZero: false,
  });
  const paymentStatus = getPaymentStatus(totalCents, paidCents);
  await order.update({ paymentStatus }, { transaction });
  return { paymentStatus, paidCents, totalCents };
};

const addPayment = async ({
  orderId: rawOrderId,
  payment: rawPayment,
  idempotencyKey: rawKey,
  performedById: rawUserId,
}) => {
  const orderId = parseId(rawOrderId, "Order ID");
  const userId = parseId(rawUserId, "User ID");
  const idempotencyKey = requireIdempotencyKey(rawKey);
  const payment = validatePaymentInput(rawPayment);

  return sequelize.transaction(async (transaction) => {
    await lockIdempotencyKey(`order-payment:${idempotencyKey}`, transaction);
    const existingPayment = await Payment.findOne({
      where: { idempotencyKey },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (existingPayment) {
      if (existingPayment.orderId !== orderId) {
        throw fail("Idempotency key was already used for another order.", 409);
      }
      return { duplicate: true, payment: existingPayment };
    }
    const order = await Order.findByPk(orderId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!order) throw fail("Order not found.", 404);
    if (order.status === "cancelled" || order.status === "completed") {
      throw fail(
        "Payments cannot be added to a completed or cancelled order.",
        409,
      );
    }

    const paymentTotals = await recalculateOrderPaymentStatus(order, transaction);
    const existingPayments = await Payment.findAll({
      where: { orderId },
      transaction,
    });
    const committedPaymentCents = existingPayments.reduce((sum, existing) => {
      if (
        existing.paymentType !== "payment" ||
        !["pending", "completed"].includes(existing.status)
      ) {
        return sum;
      }
      return sum + paymentUsdCents(existing);
    }, 0);
    if (committedPaymentCents + payment.amountUsdCents > paymentTotals.totalCents) {
      throw fail("Payment exceeds the remaining order balance.", 409);
    }

    const record = await Payment.create({
      orderId,
      receivedBy: userId,
      paymentMethod: payment.paymentMethod,
      amount: payment.amount,
      currency: payment.currency,
      exchangeRate: payment.exchangeRate,
      idempotencyKey,
      cashTendered: payment.cashTendered,
      changeAmount: payment.changeAmount,
      referenceNumber: payment.referenceNumber,
      status: payment.status,
      paidAt: payment.paidAt,
      notes: payment.notes,
    }, { transaction });
    const updated = await recalculateOrderPaymentStatus(order, transaction);
    if (updated.paymentStatus === "paid" && order.status === "pending") {
      await order.update({ status: "completed" }, { transaction });
    }
    return { duplicate: false, payment: record };
  });
};

const confirmPayment = async ({ paymentId: rawPaymentId, performedById: rawUserId }) => {
  const paymentId = parseId(rawPaymentId, "Payment ID");
  const userId = parseId(rawUserId, "User ID");
  return sequelize.transaction(async (transaction) => {
    const payment = await Payment.findByPk(paymentId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!payment) throw fail("Payment not found.", 404);
    if (payment.paymentType !== "payment" || payment.status !== "pending") {
      throw fail("Only pending payments can be confirmed.", 409);
    }
    const order = await Order.findByPk(payment.orderId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!order || order.status === "cancelled") {
      throw fail("Payment cannot be confirmed for this order.", 409);
    }

    const totals = await recalculateOrderPaymentStatus(order, transaction);
    if (paymentUsdCents(payment) > totals.totalCents - totals.paidCents) {
      throw fail("Confirming this payment would overpay the order.", 409);
    }
    payment.status = "completed";
    payment.paidAt = new Date();
    payment.receivedBy = userId;
    await payment.save({ transaction });
    const updated = await recalculateOrderPaymentStatus(order, transaction);
    if (updated.paymentStatus === "paid" && order.status === "pending") {
      await order.update({ status: "completed" }, { transaction });
    }
    return payment;
  });
};

const updateOrderStatus = async ({
  orderId: rawOrderId,
  status,
  performedById: rawUserId,
}) => {
  const orderId = parseId(rawOrderId, "Order ID");
  const userId = parseId(rawUserId, "User ID");
  if (!["processing", "completed", "cancelled"].includes(status)) {
    throw fail("Unsupported order status.");
  }

  return sequelize.transaction(async (transaction) => {
    const order = await Order.findByPk(orderId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!order) throw fail("Order not found.", 404);
    if (order.status === status) return { duplicate: true, order };
    if (order.status === "completed" || order.status === "cancelled") {
      throw fail("Completed or cancelled orders cannot change status.", 409);
    }

    if (status === "completed" && order.paymentStatus !== "paid") {
      throw fail("An order must be fully paid before it can be completed.", 409);
    }

    if (status === "cancelled") {
      const payments = await Payment.findAll({
        where: { orderId: order.id },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (calculateCompletedPayments(payments) > 0) {
        throw fail(
          "Orders with completed payments require a refund workflow before cancellation.",
          409,
        );
      }

      const stockTransactions = await InventoryTransaction.findAll({
        where: {
          sourceType: "Order",
          sourceId: order.id,
          status: "POSTED",
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      for (const stockTransaction of stockTransactions) {
        await inventoryService.reverseTransaction({
          transactionId: stockTransaction.id,
          idempotencyKey: `cancel-order:${order.id}:${stockTransaction.id}`,
          performedById: userId,
          notes: `Cancellation of ${order.orderType} order ${order.orderNumber}`,
          transaction,
        });
      }
      await Payment.update(
        { status: "cancelled" },
        { where: { orderId: order.id, status: "pending" }, transaction },
      );
    }

    await order.update({ status }, { transaction });
    return { duplicate: false, order };
  });
};

module.exports = {
  addPayment,
  calculateCompletedPayments,
  confirmPayment,
  createOnlineOrder,
  createOrder: createWalkInOrder, 
  createWalkInOrder,
  getOrder,
  getPaymentStatus,
  listOrders,
  parseMoneyCents,
  updateOrderStatus,
  validatePaymentInput,
};