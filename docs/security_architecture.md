## Authentication

- Argon2id password hashing.
- Short-lived access tokens.
- Refresh-token rotation.
- HttpOnly, Secure, SameSite cookies.
- Revoke sessions on logout or security-sensitive changes.

## Authorization

- RBAC.
- Server-side permission enforcement.
- Resource ownership checks.
- Prevent privilege escalation.
- Protect admin APIs.

## API protection

- Helmet security headers.
- Strict CORS allowlist.
- Request validation using Zod.
- Rate limiting.
- Request body size limits.
- SQL injection protection through parameterized ORM queries.
- XSS prevention and output encoding.
- CSRF protection where cookie-based authentication requires it.

## Data protection

- Never expose password hashes.
- Never log credentials or payment secrets.
- Validate file types and upload sizes.
- Keep secrets in environment variables.
- Use database backups.
- Maintain audit trails.
