- Project: TechNova – Premium Electronics E-Commerce Platform
- Architecture: Modular Monolith + RESTful API
  Objective: Build a production-style electronics e-commerce platform with a customer storefront, backend API, PostgreSQL database, Redis caching, and an administrative dashboard.
  The goal is not just to make the website functional. It is to demonstrate professional software engineering practices, including requirements analysis, system design, database normalization, security, testing, deployment, and maintainability.

* Technology stack

- Frontend & UI
  Next.js + TypeScript + Tailwind CSS + shadcn/ui
- Backend
  Node.js + Express.js
- Database
  PostgreSQL + Cache / Queue / Redis
- ORM
  Sequelize
- Testing
  Vitest + Supertest + Playwright
- Deployment
  Vercel + Render/Railway

Part A – Software Requirements Specification

- Project overview
  TechNova is an online electronics shopping platform where customers can browse, search, compare, and purchase electronic products.
- Project objectives

1. Provide a modern and responsive shopping experience.
2. Implement secure authentication and authorization.
3. Support complete product and inventory management.
4. Implement the complete shopping and checkout workflow.
5. Provide an administrative dashboard with analytics.
6. Build a maintainable and scalable REST API.
7. Demonstrate real-world software engineering practices.

- Project scope

  In scope

- Customer-facing e-commerce website.
- Admin dashboard.
- RESTful backend API.
- PostgreSQL relational database.
- Redis caching and background processing.
- Product and inventory management.
- Order and payment workflows.
- Role-based access control.
- Testing, CI/CD and deployment.

  Out of scope for initial release

- Native Android/iOS applications.
- Multi-vendor marketplace.
- Real warehouse integrations.
- International shipping integrations.
- Real payment gateway settlement.
- Microservices architecture.
  Permission architecture
  Module : Permissions
  Dashboard : dashboard.view
  Users : users.view, users.create, users.update, users.delete
  Roles : roles.view, roles.create, roles.update, roles.delete
  Products : products.view, products.create, products.update, products.delete
  Categories : categories.view, categories.manage
  Brands : brands.view, brands.manage
  Inventory : inventory.view, inventory.manage
  Orders : orders.view, orders.update, orders.cancel
  Payments : payments.view, payments.verify
  Customers : customers.view, customers.update, customers.manage
  Coupons : coupons.view, coupons.manage
  Reviews : reviews.view, reviews.moderate
  Reports : reports.view, reports.export
  Settings : settings.view, settings.update
  Audit Logs : audit_logs.view

  Authorization rules

- Super Admin has full access.
- Admin receives store-management permissions.
- Staff receives only assigned permissions.
- Customer can only access their own profile, cart, addresses, and orders.
- Users cannot grant themselves additional permissions.
- Admin cannot modify or delete the Super Admin account.
- Sensitive actions must be recorded in audit logs.

Functional requirements
