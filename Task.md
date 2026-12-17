# Task: Integrate Category Management into VENDO Using Existing Architecture

Act as a senior full-stack developer. Implement a complete Category Management feature in my existing VENDO POS / E-commerce management system.

## 1. Main Objective

Integrate Category Management into both my Express.js backend and Next.js admin dashboard.

**CRITICAL REQUIREMENT:**

Follow the existing structure, architecture, naming conventions, coding patterns, and reusable components from my current Product Management and Brand Management modules.

Do not introduce a new architecture.

Before implementing anything, inspect Product Management and Brand Management and understand how they are organized.

Use them as the reference for Category Management.

## 2. Existing Technology Stack

### Backend
- Node.js
- Express.js
- PostgreSQL
- Sequelize ORM
- Redis
- REST API

### Frontend
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- TanStack React Query
- TanStack Table
- Lucide React

## 3. Project Structure Requirements

Follow the existing Product and Brand module folder structures.

For example, if my existing modules use:
- components
- hooks
- services
- types
- lib / query-keys
- pages or App Router routes

Then implement Category Management using the same organization.

Keep naming conventions consistent.

Do not move or rename existing files.

Do not create duplicate shared components.

## 4. Backend — Category Management

Inspect my existing Category Sequelize model, migrations, associations, controllers, routes, and middleware.

Implement complete CRUD functionality:

- Get all categories.
- Get category by ID.
- Create category.
- Update category.
- Delete category.
- Search categories across all pages.
- Pagination and sorting consistent with existing modules.

Use existing database fields. Do not invent new fields.

### Validation and Data Integrity

- Category name is required.
- Prevent duplicate category names according to existing business rules.
- Validate IDs and request data.
- Handle missing categories.
- Prevent unsafe deletion when products reference a category.
- If the project supports active/inactive status, allow safe deactivation instead of deleting referenced categories.
- Never delete related products when deleting a category.

Use existing authentication, authorization, and validation middleware.

Follow existing API response formats and error-handling patterns.

## 5. Frontend — Category Management

Create a complete Category Management interface following the exact design patterns of Product Management and Brand Management.

### Category List Page

Include:
- Category table.
- Category name.
- Description if supported by the model.
- Product count if appropriate.
- Status if supported.
- Created date if appropriate.
- Search input.
- Pagination.
- Loading state.
- Empty state.
- Error state.
- Refresh functionality.

Use the existing reusable DataTable component and TanStack Table configuration where appropriate.

### Create Category

Implement a form/dialog consistent with the existing Product and Brand forms.

Support only fields that exist in the database schema.

Include:
- Form validation.
- Loading state.
- Error messages.
- Success notifications.

### Edit Category

- Load existing category data.
- Allow editing supported fields.
- Preserve existing values.
- Validate input.
- Refresh relevant queries after successful updates.

### Delete Category

- Show confirmation dialog.
- Prevent unsafe deletion if products reference the category.
- Display meaningful error messages.
- Offer deactivation instead when supported by existing business rules.

## 6. React Query Integration

Follow the existing Product and Brand hooks and services.

Implement:
- Category API services.
- Category TypeScript types.
- Category query keys.
- useCategories hook.
- useCategory hook if the existing architecture uses detail hooks.
- Create category mutation.
- Update category mutation.
- Delete category mutation.

Use the same query invalidation and error-handling patterns as the existing modules.

## 7. Redis Caching

Inspect the existing Redis implementation.

Follow the existing caching pattern if Category Management uses caching.

Ensure category create, update, and delete operations invalidate relevant category caches.

Also consider product-list caches because products contain nested category information.

Do not introduce unnecessary Redis infrastructure.

## 8. Integration with Product Management

Category Management must integrate correctly with the existing Product Management module.

Verify:

- Product forms load categories correctly.
- Category selection displays the correct category names.
- Product editing preserves the selected category.
- Product lists display nested category information correctly.
- Category filtering in Product Management continues working.
- Updating a category refreshes the displayed category name in product records.
- Category deletion does not break existing product relationships.

Do not break existing Product Variant or Brand functionality.

## 9. UI and UX Consistency

The Category Management page must look and behave consistently with my existing Product and Brand management pages.

Reuse:
- Existing DataTable.
- Existing form patterns.
- Existing dialogs.
- Existing loading components.
- Existing error handling.
- Existing toast notifications.
- Existing layout and page structure.

Do not redesign the entire admin dashboard.

## 10. Testing

Verify these scenarios:

1. Create a category.
2. View all categories.
3. Search categories across all pages.
4. View category details.
5. Update a category.
6. Delete a category without related products.
7. Attempt to delete a category referenced by products.
8. Verify category-product relationships.
9. Create a product using a category.
10. Edit a product and change its category.
11. Verify category filtering in Product Management.
12. Verify pagination and Redis cache invalidation.

## 11. Development Workflow

Work in phases:

**Phase 1 — Inspection**
- Inspect Product Management.
- Inspect Brand Management.
- Inspect existing Category implementation.
- Compare their structures.
- Report missing functionality.

**Phase 2 — Planning**
- Provide the exact files to create or modify.
- Explain how Category Management will follow the existing architecture.
- Wait for my approval before significant changes.

**Phase 3 — Backend**
- Implement Category CRUD.
- Add validation and relationship protection.
- Integrate caching.

**Phase 4 — Frontend**
- Implement Category services, hooks, types, query keys, forms, dialogs, and page.
- Follow the existing module structure.

**Phase 5 — Integration**
- Verify Product Management category selection and filtering.

**Phase 6 — Testing**
- Test all CRUD operations and existing functionality.
- Fix errors.

**Phase 7 — Summary**
- List changed and created files.
- Explain API endpoints.
- Explain how to test Category Management.

## Final Rules

- Preserve the existing project architecture.
- Follow Product and Brand Management patterns.
- Do not rewrite unrelated modules.
- Do not invent fields or APIs.
- Do not duplicate existing components.
- Do not remove working functionality.
- Do not claim success without verification.

The final result must look and behave like a natural extension of my existing VENDO admin dashboard.