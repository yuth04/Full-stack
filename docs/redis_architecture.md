## Redis usage

| Use case          | Purpose                          | Module(s)           |
| ----------------- | -------------------------------- | ------------------- |
| Product cache     | Cache popular product queries    | Products, Catalog   |
| Category cache    | Cache category navigation        | Catalog             |
| Session control   | Refresh token/session revocation | Auth                |
| Rate limiting     | Protect sensitive endpoints      | Auth                |
| Background jobs   | Process emails and notifications | Notifications       |
| Stock reservation | Temporary checkout reservations  | Inventory, Checkout |
| Dashboard cache   | Cache expensive analytics        | Reports             |
