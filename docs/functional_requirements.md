# TechNova: Functional Requirements

## 4. Functional requirements

### FR-01: Authentication and account management

| ID      | Requirement               | Priority |
| ------- | ------------------------- | -------- |
| AUTH-01 | Customer registration     | Must     |
| AUTH-02 | Email/password login      | Must     |
| AUTH-03 | Logout                    | Must     |
| AUTH-04 | Email verification        | Should   |
| AUTH-05 | Forgot/reset password     | Must     |
| AUTH-06 | Google authentication     | Could    |
| AUTH-07 | Profile management        | Must     |
| AUTH-08 | Change password           | Must     |
| AUTH-09 | Account status management | Must     |
| AUTH-10 | Session/token management  | Must     |

Security design:

- Hash passwords with Argon2id or bcrypt.
- Use short-lived access tokens.
- Use rotating refresh tokens with revocation.
- Store refresh tokens in secure, HttpOnly cookies.
- Never store plaintext passwords or refresh tokens.
- Rate-limit login and password-reset endpoints.

### FR-02: Product management

Products must support:

- Product name and slug.
- SKU.
- Description.
- Brand.
- Category and subcategory.
- Product images.
- Product specifications.
- Product variants.
- Regular and sale prices.
- Stock quantity.
- Publication status.
- Featured product status.

### FR-03: Category management

- Create, update, delete categories.
- Support parent and child categories.
- Category images.
- SEO-friendly slugs.
- Active/inactive status.
- Prevent deletion when referenced products exist, unless products are reassigned.

### FR-04: Brand management

- Brand name.
- Brand logo.
- Description.
- Slug.
- Status.
- Associated product

### FR-05: Product discovery

Customers must be able to:

- Browse products.
- Search by product name and SKU.
- Filter by brand and category.
- Filter by price range.
- Sort by price, newest, and popularity.
- View product details.
- View related products.
- See product availability.

### FR-06: Shopping cart

- Add products to cart.
- Update quantities.
- Remove cart items.
- Calculate subtotal.
- Validate current price and stock.
- Support guest and authenticated carts.
- Merge guest cart after login.

### FR-07: Wishlist

- Add/remove products.
- View saved products.
- Move products to cart.
- Prevent duplicate wishlist entries.

### FR-08: Checkout

1. Customer information.
2. Shipping address.
3. Delivery method.
4. Order summary.
5. Coupon validation.
6. Payment method selection.
7. Order confirmation.
   Prices, discounts, shipping charges, and stock must always be recalculated on the server.

### FR-09: Order management

#### Order statuses

1. Pending – Order created.
2. Confirmed – Store confirms order.
3. Processing – Preparing products.
4. Shipped – Handed to delivery.
5. Delivered – Customer receives order.
6. Cancelled – Order cancelled.
7. Refunded – Payment refunded, if applicable.
   Additional requirements:

- Order history.
- Order detail.
- Order tracking.
- Order status history.
- Admin order processing.
- Cancellation rules.
- Invoice generation.

### FR-10: Payment management

- Cash on Delivery (COD).
- KHQR payment simulation.
- Payment status tracking.
- Transaction reference.
- Payment verification.
- Payment history.

### FR-11: Inventory management

- Track stock by product variant.
- Record stock movements.
- Stock adjustments.
- Low-stock alerts.
- Prevent overselling.
- Inventory history.
- Reserve stock during checkout with an expiry policy.

### FR-12: Promotions and coupons

- Fixed discounts.
- Percentage discounts.
- Coupon expiration.
- Minimum order amount.
- Maximum discount.
- Usage limits.
- Per-customer usage limits.
- Active/inactive status.

### FR-13: Product reviews

- Customers can review purchased products.
- Rating from 1–5.
- Review comments.
- Review moderation.
- Verified-purchase indicator.
- Prevent duplicate reviews per purchase item.

### FR-15: Notifications

- Order confirmation.
- Payment confirmation.
- Shipping updates.
- Order cancellation.
- Low-stock notifications.
- Password-reset email.
  Use background jobs for email delivery rather than blocking API requests.

## 6.Backend architecture -Modular Monolith

| Module        | Responsibility                     |
| ------------- | ---------------------------------- |
| Auth          | Authentication and sessions        |
| Users         | User accounts and profiles         |
| RBAC          | Roles and permissions              |
| Catalog       | Categories, brands, specifications |
| Products      | Products, variants, images         |
| Inventory     | Stock and stock movements          |
| Cart          | Cart and cart items                |
| Wishlist      | Saved products                     |
| Checkout      | Checkout calculations              |
| Orders        | Order lifecycle                    |
| Payments      | Payment transactions               |
| Promotions    | Coupons and discounts              |
| Reviews       | Ratings and moderation             |
| Notifications | Email and notifications            |
| Reports       | Dashboard and sales analytics      |
| Audit         | Administrative activity            |
| Settings      | Store configuration                |
