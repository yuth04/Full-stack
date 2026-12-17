'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('InventoryBalances', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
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
      quantityOnHand: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      quantityReserved: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      quantityDamaged: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      reorderLevel: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    await queryInterface.sequelize.query(`
      ALTER TABLE "InventoryBalances"
      ADD CONSTRAINT "inventory_balances_nonnegative_quantities_check"
      CHECK (
        "quantityOnHand" >= 0
        AND "quantityReserved" >= 0
        AND "quantityDamaged" >= 0
        AND "reorderLevel" >= 0
      );
      CREATE INDEX "inventory_balances_product_id" ON "InventoryBalances" ("productId");
      CREATE INDEX "inventory_balances_variant_id" ON "InventoryBalances" ("variantId");
      CREATE INDEX "inventory_balances_warehouse_id" ON "InventoryBalances" ("warehouseId");
      CREATE INDEX "inventory_balances_location_id" ON "InventoryBalances" ("locationId");
    `);
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      DROP INDEX IF EXISTS "inventory_balances_location_id";
      DROP INDEX IF EXISTS "inventory_balances_warehouse_id";
      DROP INDEX IF EXISTS "inventory_balances_variant_id";
      DROP INDEX IF EXISTS "inventory_balances_product_id";
      ALTER TABLE "InventoryBalances"
      DROP CONSTRAINT IF EXISTS "inventory_balances_nonnegative_quantities_check";
    `);
    await queryInterface.dropTable('InventoryBalances');
  }
};
