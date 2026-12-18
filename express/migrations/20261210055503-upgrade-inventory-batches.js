
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const table = 'InventoryBatches';

    // Check existing columns to support recovery from partial migrations.
    const existingColumns = await queryInterface.describeTable(table);

    const addColumnIfMissing = async (column, definition) => {
      if (!existingColumns[column]) {
        await queryInterface.addColumn(table, column, definition);
      }
    };

    await addColumnIfMissing('warehouseId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Warehouses',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });

    await addColumnIfMissing('locationId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'WarehouseLocations',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });

    await addColumnIfMissing('supplierId', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await addColumnIfMissing('receiptItemId', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await addColumnIfMissing('expiryDate', {
      type: Sequelize.DATEONLY,
      allowNull: true,
    });

    await addColumnIfMissing('status', {
      type: Sequelize.STRING(30),
      allowNull: false,
      defaultValue: 'ACTIVE',
    });

    // Support products without variants.
    await queryInterface.changeColumn(table, 'variantId', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'ProductVariants',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    });

    // Add the quantity constraint only if it does not already exist.
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM pg_constraint
          WHERE conname = 'inventory_batches_quantity_check'
        ) THEN
          ALTER TABLE "InventoryBatches"
          ADD CONSTRAINT "inventory_batches_quantity_check"
          CHECK (
            "quantityReceived" >= 0
            AND "quantityRemaining" >= 0
            AND "quantityRemaining" <= "quantityReceived"
          );
        END IF;
      END
      $$;
    `);

    // Create indexes only when missing.
    // productId is intentionally excluded because it already has an index.
    await queryInterface.sequelize.query(`
      CREATE INDEX IF NOT EXISTS "inventory_batches_warehouse_id"
      ON "InventoryBatches" ("warehouseId");

      CREATE INDEX IF NOT EXISTS "inventory_batches_location_id"
      ON "InventoryBatches" ("locationId");

      CREATE INDEX IF NOT EXISTS "inventory_batches_variant_id"
      ON "InventoryBatches" ("variantId");

      CREATE INDEX IF NOT EXISTS "inventory_batches_expiry_date"
      ON "InventoryBatches" ("expiryDate");
    `);
  },

  async down(queryInterface, Sequelize) {
    const table = 'InventoryBatches';

    // Check before making any schema changes.
    const [results] = await queryInterface.sequelize.query(`
    SELECT COUNT(*) AS count
    FROM "${table}"
    WHERE "variantId" IS NULL;
  `);

    if (Number(results[0].count) > 0) {
      throw new Error(
        'Cannot rollback: variant-less inventory batches exist. ' +
        'Resolve these records before reverting this migration.'
      );
    }

    // Remove the quantity constraint.
    await queryInterface.sequelize.query(`
    ALTER TABLE "${table}"
    DROP CONSTRAINT IF EXISTS "inventory_batches_quantity_check";
  `);

    // Remove indexes introduced by this migration.
    await queryInterface.sequelize.query(`
    DROP INDEX IF EXISTS "inventory_batches_warehouse_id";
    DROP INDEX IF EXISTS "inventory_batches_location_id";
    DROP INDEX IF EXISTS "inventory_batches_variant_id";
    DROP INDEX IF EXISTS "inventory_batches_expiry_date";
  `);

    // Remove columns introduced by this migration.
    const existingColumns = await queryInterface.describeTable(table);

    for (const column of [
      'status',
      'expiryDate',
      'receiptItemId',
      'supplierId',
      'locationId',
      'warehouseId',
    ]) {
      if (existingColumns[column]) {
        await queryInterface.removeColumn(table, column);
      }
    }

    // Restore variantId to NOT NULL.
    await queryInterface.changeColumn(table, 'variantId', {
      type: Sequelize.INTEGER,
      allowNull: false,
    });
  },
};
