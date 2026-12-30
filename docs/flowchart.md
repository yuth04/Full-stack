erDiagram
USERS ||--o{ USER_ROLES : has
ROLES ||--o{ USER_ROLES : assigned
ROLES ||--o{ ROLE_PERMISSIONS : grants
PERMISSIONS ||--o{ ROLE_PERMISSIONS : included

    CATEGORIES ||--o{ PRODUCTS : contains
    BRANDS ||--o{ PRODUCTS : owns
    PRODUCTS ||--o{ PRODUCT_VARIANTS : has
    PRODUCTS ||--o{ PRODUCT_IMAGES : displays

    PRODUCT_VARIANTS ||--|| INVENTORY : tracks
    PRODUCT_VARIANTS ||--o{ INVENTORY_MOVEMENTS : records

    USERS ||--o| CARTS : owns
    CARTS ||--o{ CART_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ CART_ITEMS : selected

    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : purchased
    ORDERS ||--o{ PAYMENTS : has
    ORDERS ||--o{ ORDER_STATUS_HISTORIES : tracks

    USERS ||--o{ ADDRESSES : has
    USERS ||--o{ PRODUCT_REVIEWS : writes
    PRODUCTS ||--o{ PRODUCT_REVIEWS : receives
    COUPONS ||--o{ COUPON_USAGES : records
    USERS ||--o{ AUDIT_LOGS : performs

flowchart TD
A[Customer browses products] --> B[Select product variant]
B --> C[Add to cart]
C --> D[Review cart]
D --> E[Checkout]
E --> F[Validate price and stock]
F --> G{Valid?}
G -->|No| H[Show validation errors]
H --> D
G -->|Yes| I[Create order and reserve stock]
I --> J{Payment method}
J -->|COD| K[Pending payment]
J -->|KHQR Demo| L[Awaiting demo payment]
L --> M{Payment verified?}
M -->|No| L
M -->|Yes| N[Mark paid]
K --> O[Store confirms order]
N --> O
O --> P[Processing]
P --> Q[Shipped]
Q --> R[Delivered]

flowchart TD
A[Admin Login] --> B[Check Permission]
B --> C[Product Management]
C --> D[Create Product]
D --> E[Validate Product Data]
E --> F[Upload Images]
F --> G[Create Variants]
G --> H[Set SKU and Stock]
H --> I[Save to PostgreSQL]
I --> J[Invalidate Redis Cache]
J --> K[Publish Product]

flowchart TD
A[Developer Pushes Code] --> B[GitHub Pull Request]
B --> C[Install Dependencies]
C --> D[Lint and Type Check]
D --> E[Run Unit Tests]
E --> F[Run Integration Tests]
F --> G[Build Applications]
G --> H{All Checks Pass?}
H -->|No| I[Block Merge]
H -->|Yes| J[Merge to Main]
J --> K[Deploy Frontend]
J --> L[Deploy Backend]
L --> M[Run Database Migrations]
K --> N[Smoke Tests]
M --> N
N --> O[Deployment Complete]
