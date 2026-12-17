# Inventory source of truth audit

Audit date: 2026-12-12

## Decision

`InventoryBalance` is authoritative for current quantities. `InventoryLedger` is the immutable movement history. `InventoryService` owns balance mutations and ledger posting. `Product.qty` remains in PostgreSQL only as a deprecated legacy field for review; it is not emitted as product stock by dashboard APIs, accepted by product forms, used to allow/deny stock operations, or synchronized from balances.

## Read-only database preview

The existing `npm run inventory:legacy-stock:preview` script ran in read-only mode. It reported:

- 100 products and 4,666 units in legacy `Products.qty`.
- 2 inventory balance positions and 110 units on hand.
- 99 products where legacy quantity exceeds summed inventory balances; none where balances exceed legacy quantity.
- 0 inventory batches, 2 ledger entries, and 3 active variants across 1 product.
- No duplicate inventory balance positions, invalid location or variant ownership, or batch coverage gaps were reported.

These totals describe different records and do not establish which legacy quantities are physically present or how they should be allocated by variant, warehouse, or location.

## Findings and changes

- Stock writes were already centralized in `InventoryService`, with transaction, row-lock, nonnegative, idempotency, and ledger behavior in place. POS and online order sales call `deductStock`; order cancellation uses transaction reversal.
- The service formerly blocked operations on differences against `Product.qty`, copied balance totals back into `Product.qty`, and could post a legacy reconciliation as opening stock. These paths were removed. Ordinary receipt and adjustment remain explicit inventory movements.
- The product dashboard formerly used `Product.qty` for its stock column, statistics, and product edit form. It now displays available quantities aggregated from inventory balances and directs stock changes to Inventory.
- Storefront availability already reads active-warehouse balances. There is no dedicated Redis inventory source; storefront and dashboard product caches are invalidated after committed inventory changes. Cache failures are logged and do not roll back committed inventory.
- No database migration was needed. Existing legacy values, balances, and ledger history were left untouched. Cache namespaces were versioned to prevent older cached quantity payloads from being served.

## Safe reconciliation plan

Do not copy legacy quantities into balances automatically. Verify physical count, variant allocation, warehouse/location, and unit cost for each position. Then post only the approved differences through a documented `InventoryService` receipt or adjustment so each change has a transaction and ledger entry. Keep the read-only preview as the before/after reconciliation report.

## Remaining gaps

- The database currently has 99 legacy quantity discrepancies. Until counted and reviewed, their balance-backed available quantity is zero. This is intentional and can make those products unavailable to POS/storefront sales.
- No purchase-order receiving workflow or customer return/refund workflow was found. Order cancellation reverses inventory only for orders eligible for cancellation; completed payments require a refund workflow that is not present.
- `InventoryService.transferStock` exists, but there is no inventory transfer HTTP route or dashboard flow. This audit did not invent a new route or UI.
- Automated tests cover inventory model/service exports and available-stock aggregation, but not live PostgreSQL concurrency, full return handling, or Redis failure under committed stock changes.
