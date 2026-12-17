# Public Storefront API

The customer storefront uses the read-only `/api/v1/public` API. These routes
do not use dashboard authentication or permissions and return explicit public
DTOs rather than serialized Sequelize models.

## Routes

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/v1/public/products` | Active product catalog; `q` searches product names and active variant SKUs |
| GET | `/api/v1/public/products/:slug` | Active product details, public images, active variants, and available laptop specifications |
| GET | `/api/v1/public/products/:slug/availability` | Boolean stock availability for a product or selected variant |
| GET | `/api/v1/public/categories` | Active categories |
| GET | `/api/v1/public/categories/:slug/products` | Active products in an active category |
| GET | `/api/v1/public/brands` | Active brands |

Catalog and taxonomy list responses use the existing API envelope:

```json
{
  "success": true,
  "message": "Products retrieved successfully.",
  "data": [],
  "pagination": {
    "current_page": 1,
    "per_page": 24,
    "total": 0,
    "total_pages": 0
  }
}
```

Product detail responses return one object in `data`. Product listing fields
are limited to `id`, `slug`, `name`, `description`, `imageUrl`, `price`,
`category`, and `brand`. Product details additionally include `images`,
`variants`, and public laptop specifications. Prices are decimal strings
because the database uses decimal columns; the API does not invent a currency,
original price, or discount.

## Query parameters and validation

- Lists accept `page` (default `1`) and `limit` (default `24`, maximum `50`).
- Product lists accept `categoryId`, `brandId`, `q`, `sort`, and `inStockOnly`.
- `q` is trimmed, must be 2–100 characters, and searches product names and
  active variant SKUs.
- `sort` accepts `newest` (default), `price_asc`, `price_desc`, or `name_asc`.
- `inStockOnly` accepts only `true` or `false`. It requires the stock
  configuration below when set to `true`.
- Category product routes accept the product-list filters except `categoryId`,
  which is determined by the category slug.
- Availability accepts an optional positive integer `variantId`. If omitted,
  availability is true when any active variant is available; products without
  active variants use their product-level balance.
- Invalid query values return `400`; missing or inactive products, categories,
  and variants return `404`.

## Public stock policy

`STOREFRONT_WAREHOUSE_IDS` is a comma-separated allowlist of warehouse IDs
approved for storefront fulfillment, for example `12,15`. The API ignores
inactive warehouses and never returns warehouse, location, balance, batch, or
ledger details. Availability is computed from centralized inventory balances
using `max(0, quantityOnHand - quantityReserved - quantityDamaged)`. Product
balances are not combined with variant balances when active variants exist.

If the allowlist is missing or invalid, availability requests and
`inStockOnly=true` return `503` rather than reporting false out-of-stock.
Stock availability and stock-filtered catalog results are not cached.

## Deployment and security

- Apply migrations before deploying the updated API:
  `npx sequelize-cli db:migrate`.
- `Product.slug` and `Category.slug` are backfilled with deterministic,
  collision-safe values and unique indexes. New model-created records receive
  unique slugs. The slug columns are omitted from existing dashboard JSON
  serialization; existing dashboard routes and permissions are unchanged.
- Configure `STOREFRONT_ALLOWED_ORIGINS` as a comma-separated list of exact
  storefront origins in production, such as `https://shop.example.com`.
  Development defaults to `http://localhost:3000`.
- Public routes use Redis-backed per-IP rate limits: 120 requests per minute,
  or 30 per minute for requests with a non-empty `q`. Redis failures return
  `503`; excess requests return `429`.
- Public product, category, and brand data use separate `website:*` cache keys
  with a 60-second TTL. Existing product/category/brand cache invalidation also
  clears the corresponding public entries. Availability is always read fresh.
- Stored HTTPS image URLs are returned as HTTPS URLs. Relative stored image
  paths are normalized to `/uploads/...` and should be resolved against the
  API origin by clients.
- Public responses intentionally exclude cost prices, supplier data, internal
  quantities, serial numbers, inventory details, and privileged fields.

No separate search endpoint is needed; use `GET /api/v1/public/products?q=...`.
