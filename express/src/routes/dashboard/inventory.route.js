'use strict';

const express = require('express');
const router = express.Router();
const authorizePermission = require('../../middleware/authorizePermission');
const inventoryController = require('../../controllers/dashboard/inventoryController');

router.get('/overview', authorizePermission('inventory.read'), inventoryController.getOverview);
router.get('/balances', authorizePermission('inventory.read'), inventoryController.getBalances);
router.get('/ledger', authorizePermission('inventory.read'), inventoryController.getLedger);
router.get('/warehouses', authorizePermission('inventory.read'), inventoryController.listWarehouses);
router.post('/warehouses', authorizePermission('inventory.create'), inventoryController.createWarehouse);
router.put('/warehouses/:id', authorizePermission('inventory.update'), inventoryController.updateWarehouse);
router.post('/receive', authorizePermission('inventory.create'), inventoryController.receiveStock);
router.post('/adjust', authorizePermission('inventory.update'), inventoryController.adjustStock);

module.exports = router;
