'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "InventoryTransactionItems"
        DROP CONSTRAINT IF EXISTS "inventory_transaction_items_quantity_check";
      ALTER TABLE "InventoryLedgers"
        DROP CONSTRAINT IF EXISTS "inventory_ledgers_quantity_check";

      ALTER TABLE "InventoryTransactionItems"
        ADD CONSTRAINT "inventory_transaction_items_quantity_check"
        CHECK (
          "quantityIn" >= 0
          AND "quantityOut" >= 0
          AND ("quantityIn" = 0 OR "quantityOut" = 0)
        );

      ALTER TABLE "InventoryLedgers"
        ADD CONSTRAINT "inventory_ledgers_quantity_check"
        CHECK (
          "quantityIn" >= 0
          AND "quantityOut" >= 0
          AND ("quantityIn" = 0 OR "quantityOut" = 0)
          AND "balanceAfter" >= 0
        );
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "InventoryTransactionItems"
        DROP CONSTRAINT IF EXISTS "inventory_transaction_items_quantity_check";
      ALTER TABLE "InventoryLedgers"
        DROP CONSTRAINT IF EXISTS "inventory_ledgers_quantity_check";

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
    `);
  },
};
