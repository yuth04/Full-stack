express/
├── config/                 # DB, Redis, env validation, CORS, rate-limiters
├── docs/                   # OpenAPI / Postman specs
├── migrations/
├── models/
├── seeders/
├── scripts/
├── src/
│   ├── app.js              # Express setup, helmet, cors, request-id, error handler
│   ├── server.js           # HTTP server + graceful shutdown + DB/Redis checks
│   ├── shared/
│   │   ├── middleware/     # auth, requirePermission, validate, rateLimit, errorHandler
│   │   ├── errors/         # AppError, NotFoundError, ForbiddenError
│   │   ├── helpers/        # pagination, response wrappers, cache keys
│   │   └── utils/          # logger, crypto, date, device parser
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.js
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.service.js
│   │   │   ├── auth.repository.js
│   │   │   ├── auth.validators.js
│   │   │   └── auth.serializer.js
│   │   ├── users/          # Staff/admin accounts, roles, permissions
│   │   ├── customers/      # Customer profiles, addresses, status
│   │   ├── products/       # Catalog, specs, variants, Redis/ImageKit hooks
│   │   └── sessions/       # Sessions & SessionEvents (linked by userId / uuid)
│   └── routes/
│       ├── index.js        # Mounts /api/v1
│       ├── website.routes.js   # Public + customer-authed endpoints
│       └── dashboard.routes.js # Staff/admin RBAC-guarded endpoints
└── tests/