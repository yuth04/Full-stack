'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('InventoryTransactions', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      referenceNumber: { type: Sequelize.STRING(100), allowNull: false, unique: true },
      transactionType: { type: Sequelize.STRING(40), allowNull: false },
      status: { type: Sequelize.STRING(30), allowNull: false, defaultValue: 'DRAFT' },
      idempotencyKey: { type: Sequelize.STRING(150), allowNull: true, unique: true },
      sourceType: Sequelize.STRING(50),
      sourceId: Sequelize.INTEGER,
      createdById: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      postedById: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      postedAt: Sequelize.DATE,
      notes: Sequelize.TEXT,
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('InventoryTransactionItems', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      transactionId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'InventoryTransactions', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      productId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Products', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      variantId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'ProductVariants', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      warehouseId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Warehouses', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      locationId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'WarehouseLocations', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      batchId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'InventoryBatches', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      quantityIn: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      quantityOut: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      unitCost: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      notes: Sequelize.TEXT,
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.createTable('InventoryLedgers', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      transactionId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'InventoryTransactions', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      transactionItemId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'InventoryTransactionItems', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      transactionReference: { type: Sequelize.STRING(100), allowNull: false },
      movementType: { type: Sequelize.STRING(40), allowNull: false },
      productId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Products', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      variantId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'ProductVariants', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      warehouseId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Warehouses', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      locationId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'WarehouseLocations', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      batchId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'InventoryBatches', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      quantityIn: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      quantityOut: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      balanceAfter: { type: Sequelize.INTEGER, allowNull: false },
      unitCost: { type: Sequelize.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
      reason: Sequelize.TEXT,
      performedById: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      approvedById: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      reversalOfLedgerId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'InventoryLedgers', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });

    await queryInterface.addIndex('InventoryTransactions', ['transactionType']);
    await queryInterface.addIndex('InventoryTransactions', ['status']);
    await queryInterface.addIndex('InventoryTransactions', ['sourceType', 'sourceId']);
    await queryInterface.addIndex('InventoryTransactionItems', ['transactionId']);
    await queryInterface.addIndex('InventoryTransactionItems', ['productId', 'variantId']);
    await queryInterface.addIndex('InventoryTransactionItems', ['warehouseId', 'locationId']);
    await queryInterface.addIndex('InventoryTransactionItems', ['batchId']);
    await queryInterface.addIndex('InventoryLedgers', ['transactionId']);
    await queryInterface.addIndex('InventoryLedgers', ['transactionItemId']);
    await queryInterface.addIndex('InventoryLedgers', ['productId', 'variantId']);
    await queryInterface.addIndex('InventoryLedgers', ['warehouseId', 'locationId']);
    await queryInterface.addIndex('InventoryLedgers', ['batchId']);
    await queryInterface.addIndex('InventoryLedgers', ['movementType']);
    await queryInterface.addIndex('InventoryLedgers', ['createdAt']);

    await queryInterface.sequelize.query(`
      ALTER TABLE "InventoryTransactions"
        ADD CONSTRAINT "inventory_transactions_status_check"
        CHECK ("status" IN ('DRAFT', 'PENDING', 'POSTED', 'CANCELLED', 'REVERSED'));

      ALTER TABLE "InventoryTransactionItems"
        ADD CONSTRAINT "inventory_transaction_items_quantity_check"
        CHECK (
          "quantityIn" >= 0
          AND "quantityOut" >= 0
          AND ("quantityIn" = 0 OR "quantityOut" = 0)
          AND ("quantityIn" + "quantityOut") > 0
        );

      ALTER TABLE "InventoryLedgers"
        ADD CONSTRAINT "inventory_ledgers_quantity_check"
        CHECK (
          "quantityIn" >= 0
          AND "quantityOut" >= 0
          AND ("quantityIn" = 0 OR "quantityOut" = 0)
          AND ("quantityIn" + "quantityOut") > 0
          AND "balanceAfter" >= 0
        );

      CREATE OR REPLACE FUNCTION prevent_inventory_ledger_mutation()
      RETURNS trigger AS $$
      BEGIN
        RAISE EXCEPTION 'Inventory ledger entries are immutable';
      END;
      $$ LANGUAGE plpgsql;

      CREATE TRIGGER inventory_ledgers_immutable
      BEFORE UPDATE OR DELETE ON "InventoryLedgers"
      FOR EACH ROW EXECUTE FUNCTION prevent_inventory_ledger_mutation();
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      DROP TRIGGER IF EXISTS inventory_ledgers_immutable ON "InventoryLedgers";
      DROP FUNCTION IF EXISTS prevent_inventory_ledger_mutation();
    `);
    await queryInterface.dropTable('InventoryLedgers');
    await queryInterface.dropTable('InventoryTransactionItems');
    await queryInterface.dropTable('InventoryTransactions');
  },
};
