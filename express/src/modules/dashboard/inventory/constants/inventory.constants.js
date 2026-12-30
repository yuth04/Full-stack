"use strict";

const MAX_DATABASE_ID = 2_147_483_647;

const INVENTORY_MESSAGES = {
    OVERVIEW_SUCCESS: "Inventory overview fetched successfully.",
    BALANCES_SUCCESS: "Inventory balances fetched successfully.",
    LEDGER_SUCCESS: "Inventory ledger fetched successfully.",
    WAREHOUSES_SUCCESS: "Warehouses fetched successfully.",
    WAREHOUSE_CREATE_SUCCESS: "Warehouse created successfully.",
    WAREHOUSE_UPDATE_SUCCESS: "Warehouse updated successfully.",
    WAREHOUSE_NOT_FOUND: "Warehouse not found.",
    WAREHOUSE_FIELDS_REQUIRED: "Warehouse code and name are required.",
    RECEIVE_SUCCESS: "Stock received successfully.",
    RECEIVE_DUPLICATE: "Stock receiving was already posted.",
    ADJUST_SUCCESS: "Stock adjusted successfully.",
    ADJUST_DUPLICATE: "Stock adjustment was already posted.",
    FAILED_OVERVIEW: "Failed to fetch inventory overview.",
    FAILED_BALANCES: "Failed to fetch inventory balances.",
    FAILED_LEDGER: "Failed to fetch inventory ledger.",
    FAILED_WAREHOUSES: "Failed to fetch warehouses.",
    FAILED_CREATE_WAREHOUSE: "Failed to create warehouse.",
    FAILED_UPDATE_WAREHOUSE: "Failed to update warehouse.",
    FAILED_RECEIVE: "Failed to receive stock.",
    FAILED_ADJUST: "Failed to adjust stock.",
    REFERENCE_EXISTS: "Reference already exists. Please use a different one.",
};

const INVENTORY_STATUS = {
    DRAFT: "DRAFT",
    POSTED: "POSTED",
    REVERSED: "REVERSED",
};

const MOVEMENT_TYPES = {
    PURCHASE_RECEIVING: "PURCHASE_RECEIVING",
    SALE: "SALE",
    SALE_DEDUCTION: "SALE_DEDUCTION",
    STOCK_RESERVED: "STOCK_RESERVED",
    STOCK_RELEASED: "STOCK_RELEASED",
    ADJUSTMENT_INCREASE: "ADJUSTMENT_INCREASE",
    ADJUSTMENT_DECREASE: "ADJUSTMENT_DECREASE",
    TRANSFER_OUT: "TRANSFER_OUT",
    TRANSFER_IN: "TRANSFER_IN",
    REVERSAL: "REVERSAL",
};

module.exports = {
    MAX_DATABASE_ID,
    INVENTORY_MESSAGES,
    INVENTORY_STATUS,
    MOVEMENT_TYPES,
};