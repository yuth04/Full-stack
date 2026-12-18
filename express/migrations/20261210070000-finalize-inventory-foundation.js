'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const [mismatches] = await queryInterface.sequelize.query(`
      SELECT 'WarehouseLocations' AS table_name, child."id" AS record_id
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
      UNION ALL
      SELECT 'InventoryBatchesVariantOwnership', batch."id"
      FROM "InventoryBatches" batch
      LEFT JOIN "ProductVariants" variant
        ON variant."id" = batch."variantId"
       AND variant."productId" = batch."productId"
      WHERE batch."variantId" IS NOT NULL
        AND variant."id" IS NULL
      UNION ALL
      SELECT 'InventoryBalancesVariantOwnership', balance."id"
      FROM "InventoryBalances" balance
      LEFT JOIN "ProductVariants" variant
        ON variant."id" = balance."variantId"
       AND variant."productId" = balance."productId"
      WHERE balance."variantId" IS NOT NULL
        AND variant."id" IS NULL
      UNION ALL
      SELECT 'InventoryBatchesMissingWarehouse', batch."id"
      FROM "InventoryBatches" batch
      WHERE batch."warehouseId" IS NULL
      UNION ALL
      SELECT 'InventoryBalancesMissingWarehouse', balance."id"
      FROM "InventoryBalances" balance
      WHERE balance."warehouseId" IS NULL
      LIMIT 50
    `);

    if (mismatches.length) {
      throw new Error(
        `Inventory foundation mismatch detected; no stock data was changed: ${JSON.stringify(mismatches)}`,
      );
    }

    await queryInterface.changeColumn('InventoryBatches', 'variantId', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.changeColumn('InventoryBatches', 'warehouseId', {
      type: Sequelize.INTEGER,
      allowNull: false,
    });

    await queryInterface.changeColumn('InventoryBalances', 'productId', {
      type: Sequelize.INTEGER,
      allowNull: false,
    });
    await queryInterface.changeColumn('InventoryBalances', 'variantId', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.changeColumn('InventoryBalances', 'warehouseId', {
      type: Sequelize.INTEGER,
      allowNull: false,
    });
    for (const column of [
      'quantityOnHand',
      'quantityReserved',
      'quantityDamaged',
      'reorderLevel',
    ]) {
      await queryInterface.changeColumn('InventoryBalances', column, {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      });
    }

    await queryInterface.sequelize.query(`
      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_balances_location_requires_warehouse_check'
            AND conrelid = '"InventoryBalances"'::regclass
        ) THEN
          ALTER TABLE "InventoryBalances"
            ADD CONSTRAINT "inventory_balances_location_requires_warehouse_check"
            CHECK ("locationId" IS NULL OR "warehouseId" IS NOT NULL);
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_balances_nonnegative_quantities_check'
            AND conrelid = '"InventoryBalances"'::regclass
        ) THEN
          ALTER TABLE "InventoryBalances"
            ADD CONSTRAINT "inventory_balances_nonnegative_quantities_check"
            CHECK (
              "quantityOnHand" >= 0
              AND "quantityReserved" >= 0
              AND "quantityDamaged" >= 0
              AND "reorderLevel" >= 0
            );
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_batches_location_requires_warehouse_check'
            AND conrelid = '"InventoryBatches"'::regclass
        ) THEN
          ALTER TABLE "InventoryBatches"
            ADD CONSTRAINT "inventory_batches_location_requires_warehouse_check"
            CHECK ("locationId" IS NULL OR "warehouseId" IS NOT NULL);
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_batches_quantity_check'
            AND conrelid = '"InventoryBatches"'::regclass
        ) THEN
          ALTER TABLE "InventoryBatches"
            ADD CONSTRAINT "inventory_batches_quantity_check"
            CHECK (
              "quantityReceived" >= 0
              AND "quantityRemaining" >= 0
              AND "quantityRemaining" <= "quantityReceived"
            );
        END IF;
      END $$;

      CREATE UNIQUE INDEX IF NOT EXISTS "warehouse_locations_id_warehouse_id_unique"
        ON "WarehouseLocations" ("id", "warehouseId");

      CREATE UNIQUE INDEX IF NOT EXISTS "inventory_balances_stock_position_unique"
        ON "InventoryBalances" (
          "productId",
          COALESCE("variantId", 0),
          "warehouseId",
          COALESCE("locationId", 0)
        );

      CREATE INDEX IF NOT EXISTS "inventory_balances_product_id"
        ON "InventoryBalances" ("productId");
      CREATE INDEX IF NOT EXISTS "inventory_balances_variant_id"
        ON "InventoryBalances" ("variantId");
      CREATE INDEX IF NOT EXISTS "inventory_balances_warehouse_id"
        ON "InventoryBalances" ("warehouseId");
      CREATE INDEX IF NOT EXISTS "inventory_balances_location_id"
        ON "InventoryBalances" ("locationId");
      CREATE UNIQUE INDEX IF NOT EXISTS "product_variants_id_product_id_unique"
        ON "ProductVariants" ("id", "productId");

      DO $$ BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_batches_product_fk'
            AND conrelid = '"InventoryBatches"'::regclass
        ) THEN
          ALTER TABLE "InventoryBatches"
            ADD CONSTRAINT "inventory_batches_product_fk"
            FOREIGN KEY ("productId") REFERENCES "Products" ("id")
            ON UPDATE CASCADE ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_batches_variant_product_fk'
            AND conrelid = '"InventoryBatches"'::regclass
        ) THEN
          ALTER TABLE "InventoryBatches"
            ADD CONSTRAINT "inventory_batches_variant_product_fk"
            FOREIGN KEY ("variantId", "productId")
            REFERENCES "ProductVariants" ("id", "productId")
            ON UPDATE CASCADE ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_batches_warehouse_fk'
            AND conrelid = '"InventoryBatches"'::regclass
        ) THEN
          ALTER TABLE "InventoryBatches"
            ADD CONSTRAINT "inventory_batches_warehouse_fk"
            FOREIGN KEY ("warehouseId") REFERENCES "Warehouses" ("id")
            ON UPDATE CASCADE ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_balances_product_fk'
            AND conrelid = '"InventoryBalances"'::regclass
        ) THEN
          ALTER TABLE "InventoryBalances"
            ADD CONSTRAINT "inventory_balances_product_fk"
            FOREIGN KEY ("productId") REFERENCES "Products" ("id")
            ON UPDATE CASCADE ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_balances_variant_product_fk'
            AND conrelid = '"InventoryBalances"'::regclass
        ) THEN
          ALTER TABLE "InventoryBalances"
            ADD CONSTRAINT "inventory_balances_variant_product_fk"
            FOREIGN KEY ("variantId", "productId")
            REFERENCES "ProductVariants" ("id", "productId")
            ON UPDATE CASCADE ON DELETE RESTRICT;
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint
          WHERE conname = 'inventory_balances_warehouse_fk'
            AND conrelid = '"InventoryBalances"'::regclass
        ) THEN
          ALTER TABLE "InventoryBalances"
            ADD CONSTRAINT "inventory_balances_warehouse_fk"
            FOREIGN KEY ("warehouseId") REFERENCES "Warehouses" ("id")
            ON UPDATE CASCADE ON DELETE RESTRICT;
        END IF;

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


  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "InventoryBalances"
        DROP CONSTRAINT IF EXISTS "inventory_balances_location_same_warehouse_fk",
        DROP CONSTRAINT IF EXISTS "inventory_balances_location_requires_warehouse_check",
        DROP CONSTRAINT IF EXISTS "inventory_balances_nonnegative_quantities_check";

      ALTER TABLE "InventoryBatches"
        DROP CONSTRAINT IF EXISTS "inventory_batches_location_same_warehouse_fk",
        DROP CONSTRAINT IF EXISTS "inventory_batches_location_requires_warehouse_check";

      ALTER TABLE "WarehouseLocations"
        DROP CONSTRAINT IF EXISTS "warehouse_locations_parent_same_warehouse_fk";

      DROP INDEX IF EXISTS "inventory_balances_stock_position_unique";
      DROP INDEX IF EXISTS "inventory_balances_location_id";
      DROP INDEX IF EXISTS "inventory_balances_warehouse_id";
      DROP INDEX IF EXISTS "inventory_balances_variant_id";
      DROP INDEX IF EXISTS "inventory_balances_product_id";
      DROP INDEX IF EXISTS "warehouse_locations_id_warehouse_id_unique";
    `);

    await queryInterface.changeColumn("InventoryBatches", "variantId", {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: "ProductVariants",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "RESTRICT",
    });
  },

};
