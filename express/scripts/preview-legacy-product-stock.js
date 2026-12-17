'use strict';

const db = require('../models');

const queryRows = (sql, transaction, replacements) => db.sequelize.query(sql, {
  transaction,
  replacements,
  type: db.Sequelize.QueryTypes.SELECT,
});

const quoteIdentifier = (identifier) => `"${String(identifier).replaceAll('"', '""')}"`;

async function previewLegacyProductStock() {
  const transaction = await db.sequelize.transaction({
    isolationLevel: db.Sequelize.Transaction.ISOLATION_LEVELS.REPEATABLE_READ,
  });

  try {
    await db.sequelize.query('SET TRANSACTION READ ONLY', { transaction });

    const schema = await queryRows(`
      SELECT table_name, column_name
      FROM information_schema.columns
      WHERE table_schema = current_schema()
        AND (
          table_name IN (
            'Products', 'ProductVariants', 'InventoryBalances', 'Warehouses',
            'WarehouseLocations', 'InventoryBatches', 'InventoryTransactions',
            'InventoryTransactionItems', 'InventoryLedgers', 'ProductSerialNumbers'
          )
          OR table_name ILIKE '%stock%movement%'
          OR table_name ILIKE '%inventory%movement%'
        )
      ORDER BY table_name, ordinal_position`, transaction);

    const products = await queryRows(`
      WITH balance_totals AS (
        SELECT "productId", SUM("quantityOnHand")::bigint AS balance_qty, COUNT(*)::int AS balance_rows
        FROM "InventoryBalances"
        GROUP BY "productId"
      ), variant_totals AS (
        SELECT "productId", COUNT(*)::int AS variant_count
        FROM "ProductVariants"
        GROUP BY "productId"
      ), variant_balance_totals AS (
        SELECT "productId", COUNT(*)::int AS variant_balance_rows,
          COUNT(DISTINCT "variantId")::int AS variants_with_balance
        FROM "InventoryBalances"
        WHERE "variantId" IS NOT NULL
        GROUP BY "productId"
      )
      SELECT p.id, p."productName", p.qty AS legacy_qty,
        COALESCE(b.balance_qty, 0)::bigint AS balance_qty,
        (p.qty - COALESCE(b.balance_qty, 0))::bigint AS difference,
        COALESCE(b.balance_rows, 0) AS balance_rows,
        COALESCE(v.variant_count, 0) AS variant_count,
        COALESCE(vb.variant_balance_rows, 0) AS variant_balance_rows,
        COALESCE(vb.variants_with_balance, 0) AS variants_with_balance
      FROM "Products" p
      LEFT JOIN balance_totals b ON b."productId" = p.id
      LEFT JOIN variant_totals v ON v."productId" = p.id
      LEFT JOIN variant_balance_totals vb ON vb."productId" = p.id
      WHERE p.qty IS DISTINCT FROM COALESCE(b.balance_qty, 0)
      ORDER BY p.id`, transaction);

    const [variantsSummary] = await queryRows(`
      SELECT COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE "isActive" = TRUE)::int AS active,
        COUNT(DISTINCT "productId")::int AS products_with_variants
      FROM "ProductVariants"`, transaction);

    const variantStockColumns = await queryRows(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_schema = current_schema()
        AND table_name = 'ProductVariants'
        AND (column_name ILIKE '%qty%' OR column_name ILIKE '%quantity%' OR column_name ILIKE '%stock%')
      ORDER BY ordinal_position`, transaction);

    const variantColumns = ['id', 'productId', 'variantName', 'sku', 'sellingPrice', 'isActive'];
    const presentVariantColumns = new Set(schema
      .filter((column) => column.table_name === 'ProductVariants')
      .map((column) => column.column_name));
    const variantSelectColumns = [
      ...variantColumns.filter((column) => presentVariantColumns.has(column)),
      ...variantStockColumns.map((column) => column.column_name),
    ];
    const variants = products.length && variantSelectColumns.length
      ? await queryRows(`
        SELECT ${variantSelectColumns.map(quoteIdentifier).join(', ')}
        FROM "ProductVariants"
        WHERE "productId" IN (:productIds)
        ORDER BY "productId", id`, transaction, {
        productIds: products.map((product) => product.id),
      })
      : [];

    const balances = products.length
      ? await queryRows(`
        SELECT b."productId", p."productName", b."variantId", v."variantName", v.sku,
          b."warehouseId", w.code AS warehouse_code, w.name AS warehouse_name,
          w."isActive" AS warehouse_active, w."isDefault" AS warehouse_default,
          b."locationId", l.code AS location_code, l.name AS location_name,
          b."quantityOnHand", b."quantityReserved", b."quantityDamaged"
        FROM "InventoryBalances" b
        JOIN "Products" p ON p.id = b."productId"
        LEFT JOIN "ProductVariants" v ON v.id = b."variantId" AND v."productId" = b."productId"
        LEFT JOIN "Warehouses" w ON w.id = b."warehouseId"
        LEFT JOIN "WarehouseLocations" l ON l.id = b."locationId" AND l."warehouseId" = b."warehouseId"
        WHERE b."productId" IN (:productIds)
        ORDER BY b."productId", b."variantId", b."warehouseId", b."locationId"`, transaction, {
        productIds: products.map((product) => product.id),
      })
      : [];

    const batchGaps = products.length
      ? await queryRows(`
        SELECT b."productId", b."variantId", b."warehouseId", b."locationId",
          b."quantityOnHand",
          COALESCE(SUM(CASE WHEN lot.status = 'ACTIVE' THEN lot."quantityRemaining" ELSE 0 END), 0)::bigint AS active_batch_remaining,
          COUNT(lot.id)::int AS batch_rows
        FROM "InventoryBalances" b
        LEFT JOIN "InventoryBatches" lot ON lot."productId" = b."productId"
          AND lot."variantId" IS NOT DISTINCT FROM b."variantId"
          AND lot."warehouseId" = b."warehouseId"
          AND lot."locationId" IS NOT DISTINCT FROM b."locationId"
        WHERE b."productId" IN (:productIds)
        GROUP BY b.id
        HAVING COUNT(lot.id) > 0
          AND COALESCE(SUM(CASE WHEN lot.status = 'ACTIVE' THEN lot."quantityRemaining" ELSE 0 END), 0) <> b."quantityOnHand"
        ORDER BY b."productId", b."variantId", b."warehouseId", b."locationId"`, transaction, {
        productIds: products.map((product) => product.id),
      })
      : [];

    const duplicatePositions = await queryRows(`
      SELECT "productId", "variantId", "warehouseId", "locationId", COUNT(*)::int AS rows
      FROM "InventoryBalances"
      GROUP BY "productId", "variantId", "warehouseId", "locationId"
      HAVING COUNT(*) > 1
      ORDER BY "productId", "variantId", "warehouseId", "locationId"`, transaction);

    const warehouses = await queryRows(`
      SELECT id, code, name, "isActive", "isDefault"
      FROM "Warehouses"
      ORDER BY "isDefault" DESC, name`, transaction);

    const [stockTotals] = await queryRows(`
      SELECT
        (SELECT COUNT(*)::int FROM "Products") AS product_count,
        (SELECT COALESCE(SUM(qty), 0)::bigint FROM "Products") AS legacy_qty_total,
        (SELECT COUNT(*)::int FROM "Products" WHERE qty > 0) AS products_with_positive_qty,
        (SELECT COUNT(*)::int FROM "Products" WHERE qty = 0) AS products_with_zero_qty,
        (SELECT COUNT(*)::int FROM "Products" WHERE qty < 0) AS products_with_negative_qty,
        (SELECT COUNT(*)::int FROM "InventoryBalances") AS balance_positions,
        (SELECT COALESCE(SUM("quantityOnHand"), 0)::bigint FROM "InventoryBalances") AS balance_qty_total,
        (SELECT COUNT(*)::int FROM "InventoryBatches") AS batch_count,
        (SELECT COALESCE(SUM("quantityRemaining"), 0)::bigint FROM "InventoryBatches" WHERE status = 'ACTIVE') AS active_batch_qty,
        (SELECT COUNT(*)::int FROM "ProductSerialNumbers") AS serial_number_count,
        (SELECT COUNT(*)::int FROM "InventoryTransactions") AS transaction_count,
        (SELECT COUNT(*)::int FROM "InventoryLedgers") AS ledger_entry_count`, transaction);

    const locations = await queryRows(`
      SELECT l.id, l."warehouseId", w.code AS warehouse_code,
        l.code, l.name, l."isActive", l."parentLocationId"
      FROM "WarehouseLocations" l
      JOIN "Warehouses" w ON w.id = l."warehouseId"
      ORDER BY l."warehouseId", l.code`, transaction);

    const movementTables = await queryRows(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = current_schema()
        AND (table_name ILIKE '%stock%movement%' OR table_name ILIKE '%inventory%movement%')
      ORDER BY table_name`, transaction);

    await transaction.commit();
    const stockRelevantFields = schema.filter((column) =>
      /qty|quantity|stock/i.test(column.column_name),
    );
    return {
      mode: 'read-only preview; no inventory records changed',
      generatedAt: new Date().toISOString(),
      schemaTables: [...new Set(schema.map((column) => column.table_name))],
      stockRelevantFields,
      stockTotals,
      legacyStockProducts: products,
      variantsSummary,
      variantStockColumns,
      variantsForMismatchedProducts: variants,
      balancesForMismatchedProducts: balances,
      batchCoverageGaps: batchGaps,
      duplicateBalancePositions: duplicatePositions,
      warehouses,
      locations,
      legacyMovementTables: movementTables,
    };
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();
    throw error;
  } finally {
    await db.sequelize.close();
  }
}

previewLegacyProductStock()
  .then((report) => process.stdout.write(`${JSON.stringify(report, null, 2)}\n`))
  .catch((error) => {
    process.stderr.write(`Legacy stock preview failed: ${error.name}: ${error.message}\n`);
    process.exitCode = 1;
  });
