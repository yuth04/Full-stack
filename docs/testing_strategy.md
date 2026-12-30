# TechNova: Testing Strategy

## 1. Test levels

| Level             | Tooling              | Scope                                                        |
|-------------------|----------------------|--------------------------------------------------------------|
| Unit tests        | Vitest               | Services, utilities, validators, business rules              |
| Integration tests | Vitest + Supertest   | API, database, authentication, permissions                   |
| E2E tests         | Playwright           | Complete customer and admin workflows                        |