'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    // Fail with a useful error before constraints are added if older/manual
    // writes already associate a location with a different warehouse.
    const [mismatches] = await queryInterface.sequelize.query(`
      SELECT 'WarehouseLocations' AS table_name, child."id"
      FROM "WarehouseLocations" child
      LEFT JOIN "WarehouseLocations" parent
        ON parent."id" = child."parentLocationId"
       AND parent."warehouseId" = child."warehouseId"
      WHERE child."parentLocationId" IS NOT NULL
        AND parent."id" IS NULL
      UNION ALL
      SELECT 'InventoryBatches', batch."id"
      FROM "InventoryBatches" batch
      LEFT JOIN "WarehouseLocations" location
        ON location."id" = batch."locationId"
       AND location."warehouseId" = batch."warehouseId"
      WHERE batch."locationId" IS NOT NULL
        AND location."id" IS NULL
      UNION ALL
      SELECT 'InventoryBalances', balance."id"
      FROM "InventoryBalances" balance
      LEFT JOIN "WarehouseLocations" location
        ON location."id" = balance."locationId"
       AND location."warehouseId" = balance."warehouseId"
      WHERE balance."locationId" IS NOT NULL
        AND location."id" IS NULL
      LIMIT 20;
    `);

    if (mismatches.length) {
      throw new Error(
        `Inventory location/warehouse mismatches must be resolved before adding constraints: ${JSON.stringify(mismatches)}`,
      );
    }

    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "warehouse_locations_id_warehouse_id_unique"
        ON "WarehouseLocations" ("id", "warehouseId");

      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_batches_location_requires_warehouse_check'
            AND conrelid = '"InventoryBatches"'::regclass
        ) THEN
          ALTER TABLE "InventoryBatches"
            ADD CONSTRAINT "inventory_batches_location_requires_warehouse_check"
            CHECK ("locationId" IS NULL OR "warehouseId" IS NOT NULL);
        END IF;
      END $$;

      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'warehouse_locations_parent_same_warehouse_fk'
            AND conrelid = '"WarehouseLocations"'::regclass
        ) THEN
          ALTER TABLE "WarehouseLocations"
            ADD CONSTRAINT "warehouse_locations_parent_same_warehouse_fk"
            FOREIGN KEY ("parentLocationId", "warehouseId")
            REFERENCES "WarehouseLocations" ("id", "warehouseId")
            ON UPDATE CASCADE ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_batches_location_same_warehouse_fk'
            AND conrelid = '"InventoryBatches"'::regclass
        ) THEN
          ALTER TABLE "InventoryBatches"
            ADD CONSTRAINT "inventory_batches_location_same_warehouse_fk"
            FOREIGN KEY ("locationId", "warehouseId")
            REFERENCES "WarehouseLocations" ("id", "warehouseId")
            ON UPDATE CASCADE ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_balances_location_same_warehouse_fk'
            AND conrelid = '"InventoryBalances"'::regclass
        ) THEN
          ALTER TABLE "InventoryBalances"
            ADD CONSTRAINT "inventory_balances_location_same_warehouse_fk"
            FOREIGN KEY ("locationId", "warehouseId")
            REFERENCES "WarehouseLocations" ("id", "warehouseId")
            ON UPDATE CASCADE ON DELETE RESTRICT;
        END IF;
      END $$;
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "InventoryBalances"
        DROP CONSTRAINT IF EXISTS "inventory_balances_location_same_warehouse_fk";
      ALTER TABLE "InventoryBatches"
        DROP CONSTRAINT IF EXISTS "inventory_batches_location_same_warehouse_fk";
      ALTER TABLE "InventoryBatches"
        DROP CONSTRAINT IF EXISTS "inventory_batches_location_requires_warehouse_check";
      ALTER TABLE "WarehouseLocations"
        DROP CONSTRAINT IF EXISTS "warehouse_locations_parent_same_warehouse_fk";
      DROP INDEX IF EXISTS "warehouse_locations_id_warehouse_id_unique";
    `);
  },
};
