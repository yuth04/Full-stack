"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const Sequelize = require("sequelize");

test("order models register normalized associations and foreign keys", () => {
  const db = require("../models");

  assert.ok(db.OrderAddress);
  assert.ok(db.OrderTotal);
  assert.ok(db.Order.associations.items);
  assert.ok(db.Order.associations.addresses);
  assert.ok(db.Order.associations.totals);
  assert.ok(db.Order.associations.payments);
  assert.ok(db.Order.associations.warehouse);
  assert.ok(db.OrderItem.associations.order);
  assert.ok(db.OrderItem.associations.product);
  assert.ok(db.OrderItem.associations.variant);
  assert.ok(db.OrderAddress.associations.order);
  assert.ok(db.OrderTotal.associations.order);
  assert.ok(db.Payment.associations.order);
  assert.ok(db.Payment.associations.originalPayment);
  assert.ok(db.Payment.associations.refunds);
  assert.ok(db.Product.associations.orderItems);
  assert.ok(db.ProductVariant.associations.orderItems);
  assert.equal(db.ProductVariant.associations.orderItems.foreignKey, "variantId");
  assert.ok(db.User.associations.customerOrders);
  assert.ok(db.User.associations.cashierOrders);
  assert.ok(db.User.associations.paymentsReceived);
  assert.equal(db.Order.rawAttributes.cashierId.allowNull, true);
  assert.equal(db.Order.rawAttributes.totalAmount, undefined);
  assert.equal(db.Order.rawAttributes.warehouseId.allowNull, true);
  assert.equal(db.Order.rawAttributes.idempotencyKey.unique, true);
  assert.equal(db.Order.rawAttributes.idempotencyHash.allowNull, true);
  assert.equal(db.Order.rawAttributes.shippingAddress, undefined);
  assert.equal(db.OrderTotal.rawAttributes.orderId.allowNull, false);
  assert.equal(db.Payment.rawAttributes.idempotencyKey.unique, true);
});

test("completed cash payments require reconciled tender and KHR rate", async () => {
  const { Payment } = require("../models");

  const cashPayment = Payment.build({
    orderId: 1,
    paymentMethod: "cash",
    amount: "10.00",
    currency: "USD",
    status: "completed",
    cashTendered: "15.00",
    changeAmount: "5.00",
  });
  await assert.doesNotReject(cashPayment.validate());

  const incorrectChange = Payment.build({
    orderId: 1,
    paymentMethod: "cash",
    amount: "10.00",
    currency: "USD",
    status: "completed",
    cashTendered: "15.00",
    changeAmount: "4.00",
  });
  await assert.rejects(incorrectChange.validate(), /Cash tender and change/);

  const missingKhrRate = Payment.build({
    orderId: 1,
    paymentMethod: "qr",
    amount: "41000.00",
    currency: "KHR",
    status: "completed",
  });
  await assert.rejects(missingKhrRate.validate(), /KHR-per-USD exchange rate/);

  const unlinkedRefund = Payment.build({
    orderId: 1,
    paymentMethod: "cash",
    paymentType: "refund",
    amount: "5.00",
    currency: "USD",
    status: "completed",
  });
  await assert.rejects(unlinkedRefund.validate(), /reference their original payment/);
});

test("order migrations define normalized tables and case-correct foreign keys", async () => {
  const tables = new Map();
  const indexes = [];
  const sql = [];
  const queryInterface = {
    async createTable(name, columns) {
      tables.set(name, columns);
    },
    async addIndex(table, fields, options) {
      indexes.push({ table, fields, options });
    },
    sequelize: {
      async query(statement) {
        sql.push(statement);
      },
    },
  };
  const migrationNames = [
    "20261210071219-create-order",
    "20261210071326-create-order-item",
    "20261210071405-create-payment",
    "20261210071420-create-order-address",
    "20261210071430-create-order-total",
  ];

  for (const migrationName of migrationNames) {
    const migration = require(`../migrations/${migrationName}`);
    await migration.up(queryInterface, Sequelize);
  }

  assert.deepEqual([...tables.keys()], [
    "Orders",
    "OrderItems",
    "Payments",
    "OrderAddresses",
    "OrderTotals",
  ]);
  assert.equal(tables.get("Orders").cashierId.allowNull, true);
  assert.equal(tables.get("Orders").totalAmount, undefined);
  assert.equal(tables.get("Orders").customerId.references.model, "Users");
  assert.equal(tables.get("Orders").cashierId.references.model, "Users");
  assert.equal(tables.get("OrderItems").orderId.references.model, "Orders");
  assert.equal(tables.get("OrderItems").productId.references.model, "Products");
  assert.equal(tables.get("OrderItems").variantId.references.model, "ProductVariants");
  assert.equal(tables.get("Payments").orderId.references.model, "Orders");
  assert.equal(tables.get("Payments").receivedBy.references.model, "Users");
  assert.equal(tables.get("Payments").idempotencyKey.unique, true);
  assert.equal(tables.get("OrderAddresses").orderId.references.model, "Orders");
  assert.equal(tables.get("OrderTotals").orderId.references.model, "Orders");
  assert.ok(indexes.some((index) =>
    index.table === "OrderTotals" &&
    index.fields.join(",") === "orderId" &&
    index.options.unique === true,
  ));
  assert.ok(indexes.some((index) =>
    index.table === "Payments" &&
    index.fields.join(",") === "id,orderId" &&
    index.options.unique === true,
  ));
  assert.match(sql.join("\n"), /payments_refund_same_order_fk/);
  assert.match(sql.join("\n"), /payments_completed_immutable/);
});

test("POS order extension adds nullable warehouse and unique idempotency metadata", async () => {
  const columns = [];
  const indexes = [];
  const removedIndexes = [];
  const removedColumns = [];
  const queryInterface = {
    async addColumn(table, name, definition) {
      columns.push({ table, name, definition });
    },
    async addIndex(table, fields, options) {
      indexes.push({ table, fields, options });
    },
    async removeIndex(table, index) {
      removedIndexes.push({ table, index });
    },
    async removeColumn(table, name) {
      removedColumns.push({ table, name });
    },
  };
  const migration = require("../migrations/20261210071500-extend-orders-for-pos");

  await migration.up(queryInterface, Sequelize);
  assert.equal(columns[0].name, "warehouseId");
  assert.equal(columns[0].definition.allowNull, true);
  assert.equal(columns[0].definition.references.model, "Warehouses");
  assert.equal(columns[1].name, "idempotencyKey");
  assert.equal(columns[2].name, "idempotencyHash");
  assert.equal(indexes[1].options.unique, true);

  await migration.down(queryInterface);
  assert.equal(removedIndexes.length, 2);
  assert.deepEqual(removedColumns, [
    { table: "Orders", name: "idempotencyHash" },
    { table: "Orders", name: "idempotencyKey" },
    { table: "Orders", name: "warehouseId" },
  ]);
});

test("POS payment validation handles cash change and leaves non-cash payments pending", () => {
  const service = require("../src/services/order/orderService");

  const cash = service.validatePaymentInput({
    paymentMethod: "cash",
    amount: "8.00",
    currency: "USD",
    cashTendered: "10.00",
  });
  assert.equal(cash.status, "completed");
  assert.equal(cash.changeAmount, "2.00");
  assert.equal(cash.amountUsdCents, 800);

  const qr = service.validatePaymentInput({
    paymentMethod: "qr",
    amount: "41000",
    currency: "KHR",
    exchangeRate: "4100",
    referenceNumber: "QR-123",
  });
  assert.equal(qr.status, "pending");
  assert.equal(qr.amountUsdCents, 1000);
  assert.equal(qr.cashTendered, null);

  assert.throws(() => service.validatePaymentInput({
    paymentMethod: "cash",
    amount: "8",
    currency: "USD",
    cashTendered: "7",
  }), /Cash tender must be at least/);
  assert.throws(() => service.validatePaymentInput({
    paymentMethod: "qr",
    amount: "41000",
    currency: "KHR",
  }), /KHR payments require/);
});

test("POS payment status is based only on completed payments", () => {
  const service = require("../src/services/order/orderService");
  const completed = service.calculateCompletedPayments([
    { status: "completed", paymentType: "payment", amount: "12.00", currency: "USD" },
    { status: "pending", paymentType: "payment", amount: "5.00", currency: "USD" },
    { status: "completed", paymentType: "refund", amount: "2.00", currency: "USD" },
  ]);
  assert.equal(completed, 1000);
  assert.equal(service.getPaymentStatus(1200, completed), "partially_paid");
  assert.equal(service.getPaymentStatus(1200, 0), "unpaid");
  assert.equal(service.getPaymentStatus(1200, 1200), "paid");
});

test("POS checkout prices from the database, forwards one transaction, and is idempotent", async (t) => {
  const db = require("../models");
  const orderService = require("../src/services/order/orderService");
  const inventoryService = require("../src/services/inventory/inventoryService");
  const transaction = { LOCK: { UPDATE: "UPDATE" } };
  const saved = [];
  const resultData = { items: [], payments: [], inventoryCalls: [] };
  let existingOrder = null;
  const restore = (target, key, value) => {
    const hadOwn = Object.prototype.hasOwnProperty.call(target, key);
    const original = target[key];
    target[key] = value;
    saved.push(() => {
      if (hadOwn) target[key] = original;
      else delete target[key];
    });
  };
  t.after(() => saved.reverse().forEach((restoreMethod) => restoreMethod()));

  restore(db.sequelize, "query", async () => []);
  restore(db.sequelize, "transaction", async (callback) => callback(transaction));
  restore(db.Order, "findOne", async () => existingOrder);
  restore(db.Order, "create", async (values) => {
    existingOrder = {
      ...values,
      id: 501,
      async update(patch) {
        Object.assign(this, patch);
      },
    };
    return existingOrder;
  });
  restore(db.Order, "findByPk", async () => existingOrder);
  restore(db.Warehouse, "findOne", async () => ({ id: 3 }));
  restore(db.User, "findOne", async () => null);
  restore(db.Product, "findByPk", async () => ({
    id: 7,
    productName: "Server-priced product",
    price: "19.99",
    isActive: true,
  }));
  restore(db.ProductVariant, "count", async () => 0);
  restore(db.OrderItem, "create", async (values) => {
    resultData.items.push(values);
    return values;
  });
  restore(db.OrderTotal, "create", async (values) => values);
  restore(db.Payment, "create", async (values) => {
    resultData.payments.push(values);
    return values;
  });
  restore(inventoryService, "deductStock", async (values) => {
    resultData.inventoryCalls.push(values);
    return { duplicate: false };
  });

  const input = {
    idempotencyKey: "checkout-test-key",
    warehouseId: 3,
    locationId: null,
    items: [{
      productId: 7,
      variantId: null,
      quantity: 2,
      unitPrice: "0.01",
    }],
    payments: [{
      paymentMethod: "cash",
      amount: "39.98",
      currency: "USD",
      cashTendered: "40.00",
    }],
    performedById: 5,
    permissions: [],
  };

  const first = await orderService.createOrder(input);
  assert.equal(first.duplicate, false);
  assert.equal(resultData.items[0].unitPrice, "19.99");
  assert.equal(resultData.items[0].total, "39.98");
  assert.match(existingOrder.idempotencyHash, /^[a-f0-9]{64}$/);
  assert.equal(resultData.payments[0].status, "completed");
  assert.equal(resultData.inventoryCalls.length, 1);
  assert.equal(resultData.inventoryCalls[0].transaction, transaction);

  const duplicate = await orderService.createOrder(input);
  assert.equal(duplicate.duplicate, true);
  assert.equal(resultData.inventoryCalls.length, 1);
  await assert.rejects(
    orderService.createOrder({
      ...input,
      items: [{ ...input.items[0], quantity: 3 }],
    }),
    (error) => error.statusCode === 409,
  );
  assert.equal(resultData.inventoryCalls.length, 1);
});
