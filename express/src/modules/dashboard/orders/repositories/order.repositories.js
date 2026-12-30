
"use strict";

const db = require("../../../../../models");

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

module.exports = {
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
};
