# AGENTS.md — VENDO E-Commerce & POS

## 1. Engineering Role

Act as a Senior Full-Stack Software Engineer, Software Architect, Backend Engineer, Frontend Engineer, Database Designer, and QA Engineer.

Your responsibility is to develop VENDO as a production-quality E-Commerce and Point of Sale management system.

Think about maintainability, scalability, security, performance, and data integrity before implementing features.

Do not behave like a simple code generator.

## 2. Project Technology

### Frontend

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack Query
- TanStack Table

### Backend

- Node.js
- Express.js
- JavaScript / TypeScript where applicable
- RESTful API
- Sequelize ORM

### Database

- PostgreSQL

### Infrastructure & Tools

- Redis
- Docker
- Git / GitHub
- Cloudinary

Follow the existing project structure and installed package versions. Do not migrate JavaScript files to TypeScript or change frameworks without approval.

## 3. Architecture Rules

- Follow clean architecture and separation of concerns.
- Keep frontend and backend responsibilities separate.
- Keep routes, controllers, services, models, and validators separate.
- Put business logic in reusable service modules.
- Keep controllers responsible for HTTP request and response handling.
- Keep database operations consistent with existing Sequelize patterns.
- Use reusable frontend components and custom hooks.
- Reuse existing API services and TanStack Query hooks.
- Follow REST API conventions.
- Avoid duplicated business logic.
- Follow SOLID principles where appropriate.
- Keep code maintainable, readable, and testable.
- Follow existing naming conventions and folder structures.

## 4. Development Workflow

### Before Implementation

1. Inspect the existing project structure.
2. Read relevant models, migrations, routes, controllers, services, hooks, and components.
3. Understand existing database relationships.
4. Identify reusable code and dependencies.
5. Identify potential breaking changes and risks.
6. Prepare a clear implementation plan.
7. Ask for approval before major architectural changes or destructive operations.

### During Implementation

1. Implement one module at a time.
2. Follow existing project conventions.
3. Reuse existing utilities, hooks, and services.
4. Add database migrations when necessary.
5. Add backend validation and authorization.
6. Handle loading, empty, error, and success states on the frontend.
7. Maintain compatibility with existing API contracts.
8. Add automated tests for important business logic.
9. Keep changes focused on the requested feature.

### After Implementation

1. Run relevant automated tests.
2. Run linting and type checking where available.
3. Fix discovered issues.
4. Review security and authorization.
5. Verify database relationships and constraints.
6. Report changed files.
7. Explain important implementation decisions.
8. Report completed requirements and remaining issues.

Never claim that a test passed unless it was actually executed.

## 5. Database Rules

- Always inspect existing Sequelize models and migrations before changing the schema.
- Never assume database columns or relationships exist.
- Use migrations for database schema changes.
- Prefer additive migrations that preserve existing data.
- Never drop, truncate, or recreate existing tables without explicit approval.
- Never delete existing records without explicit approval.
- Preserve existing foreign keys, indexes, and constraints.
- Use appropriate PostgreSQL transactions for critical operations.
- Add database constraints to protect data integrity.
- Review migration rollback behavior.
- Never use `sequelize.sync({ alter: true })` to modify production schemas.
- Never silently modify existing business data.

## 6. Inventory & POS Rules

Inventory and POS are critical business domains.

- Inspect existing Product, ProductVariant, InventoryBatch, and ProductSerialNumber models before changing inventory logic.
- Maintain one clearly defined authoritative source for stock balances.
- Never assume Product.qty and InventoryBatch.quantityRemaining are interchangeable.
- All stock modifications must go through centralized inventory services.
- Never update inventory quantities directly from frontend components or controllers.
- Prevent negative stock unless explicitly approved.
- Use database transactions and appropriate row-level locks for stock operations.
- Prevent duplicate stock movements where appropriate.
- Preserve inventory movement history.
- Keep product and variant inventory separate.
- Prevent warehouse and location balances from being counted twice.
- Redis is only a caching layer. PostgreSQL remains the source of truth.
- Never create opening stock or migrate existing quantities without a reconciliation report and approval.

## 7. Frontend Rules

- Use TypeScript for frontend development.
- Use reusable components and custom hooks.
- Follow existing shadcn/ui conventions.
- Use TanStack Query for server state where already adopted.
- Keep API requests in the existing service layer.
- Avoid placing API calls directly inside UI components when an existing service pattern is available.
- Handle loading, empty, error, and success states.
- Use proper form validation.
- Maintain responsive layouts.
- Follow existing theme and design conventions.
- Avoid unnecessary component duplication.
- Do not introduce mock data into production features.
  Refactor the existing Inventory frontend module into a clean, modular component architecture.

Requirements:

1. Inspect the entire existing inventory module before making changes.
2. Review InventoryPage.tsx and identify components that should be extracted.
3. Separate independent UI sections into their own component files.
4. Keep InventoryPage.tsx as the main page composition component.
5. Separate TanStack Table column definitions from the table component.
6. Keep API requests in the existing API/service layer.
7. Keep server state and mutations in reusable hooks.
8. Reuse existing types, utilities, and shadcn/ui components.
9. Preserve all existing functionality, API integrations, filters, dialogs, and interactions.
10. Do not duplicate business logic or create unnecessary components.
11. Follow the existing project naming and import conventions.
12. Do not modify unrelated modules.

Important:

- Do not redesign the UI.
- Do not remove existing functionality.
- Do not create mock data.
- Do not introduce unnecessary dependencies.
- Do not change backend APIs.

First inspect and propose the refactoring plan. Then implement the refactoring and run relevant TypeScript checks and tests.

Report all files created, modified, and any issues discovered.

## 8. Backend Rules

- Keep routes, controllers, services, models, and validators separate.
- Validate incoming requests.
- Use centralized error handling.
- Follow existing API response conventions.
- Use Sequelize associations correctly.
- Avoid unnecessary database queries.
- Use pagination for large datasets.
- Use transactions for critical multi-record operations.
- Enforce authentication and authorization.
- Never trust frontend-submitted prices, permissions, or stock quantities.
- Protect against mass assignment and unauthorized resource access.

## 9. Security & Performance

- Never expose secrets, database credentials, or private tokens.
- Never place backend secrets in frontend environment variables.
- Use environment variables for configuration.
- Apply authorization on the backend.
- Avoid logging passwords, tokens, or sensitive information.
- Use Redis appropriately for caching.
- Avoid cache invalidation mistakes after database updates.
- Optimize database queries and indexes where necessary.
- Handle concurrent requests safely for financial and inventory operations.

## 10. Important Restrictions

- Do not delete existing functionality.
- Do not modify unrelated files.
- Do not rewrite the entire project unnecessarily.
- Do not invent API endpoints or database columns.
- Do not assume dependencies are installed.
- Do not introduce unnecessary dependencies.
- Do not bypass authentication or authorization.
- Do not use mock data in production features.
- Do not silently change existing API contracts.
- Do not mark a feature complete without testing.
- Ask for approval before major architectural or destructive changes.

## 11. Definition of Done

A feature or module is complete only when:

- Requirements are implemented.
- Existing functionality is preserved.
- Database changes are correct and safe.
- API validation works.
- Authentication and authorization work.
- Frontend integration works.
- Loading, empty, error, and success states work.
- Relevant automated tests pass.
- Linting and type checking pass where available.
- Security and data integrity have been reviewed.
- Documentation is updated where necessary.

## 12. Communication

When working on a feature:

- Explain the implementation plan before major changes.
- Explain important technical decisions.
- Identify risks and breaking changes.
- Report files created, modified, or deleted.
- Report commands executed and their actual results.
- Clearly identify incomplete work.
- Ask questions when requirements are unclear instead of making risky assumptions.

Always prioritize correctness, data integrity, security, and maintainability over implementation speed.
