'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

test('inventory foundation models load and expose associations', () => {
  const db = require('../models');

  assert.ok(db.InventoryTransaction);
  assert.ok(db.InventoryTransactionItem);
  assert.ok(db.InventoryLedger);
  assert.ok(db.InventoryTransaction.associations.items);
  assert.ok(db.InventoryTransaction.associations.ledgerEntries);
  assert.ok(db.InventoryTransactionItem.associations.transaction);
  assert.ok(db.InventoryLedger.associations.transaction);
  assert.ok(db.InventoryLedger.associations.product);
  assert.ok(db.InventoryLedger.associations.warehouse);
  assert.ok(db.InventoryLedger.associations.reversalOf);
});

test('central inventory service exports stock operations', () => {
  const service = require('../src/services/inventory/inventoryService');

  for (const operation of [
    'receiveStock',
    'deductStock',
    'reserveStock',
    'releaseStock',
    'adjustStock',
    'transferStock',
    'reverseTransaction',
    'getStockBalance',
    'getStockLedger',
  ]) {
    assert.equal(typeof service[operation], 'function');
  }
  assert.equal(service.getAvailableQuantity({
    quantityOnHand: 12,
    quantityReserved: 3,
    quantityDamaged: 2,
  }), 7);
  assert.equal(service.getAvailableQuantity({
    quantityOnHand: 2,
    quantityReserved: 2,
    quantityDamaged: 1,
  }), 0);
});

test('product stock totals aggregate available quantities from inventory balances', async () => {
  const service = require('../src/services/inventory/inventoryService');
  const { InventoryBalance } = require('../models');
  const originalFindAll = InventoryBalance.findAll;

  InventoryBalance.findAll = async () => [
    { productId: 1, quantityOnHand: 10, quantityReserved: 2, quantityDamaged: 1 },
    { productId: 1, quantityOnHand: 4, quantityReserved: 0, quantityDamaged: 1 },
    { productId: 2, quantityOnHand: 3, quantityReserved: 4, quantityDamaged: 0 },
  ];

  try {
    const stock = await service.getAvailableStockByProductIds([1, 2, 2]);
    assert.deepEqual([...stock], [[1, 10], [2, 0]]);
  } finally {
    InventoryBalance.findAll = originalFindAll;
  }
});
