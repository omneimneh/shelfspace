---
name: secure-code
description: Security rules and a review checklist for sensitive code. Use when touching authentication, sessions, roles, permissions, multi-tenant access, user input, database queries, stored data, secrets, uploads, API endpoints, Docker, or deployment.
---

# Write secure code

Use the current OWASP ASVS and OWASP Cheat Sheets as references. Look them up when you are unsure.

## Before coding

1. Name the data and actions that need protection.
2. Name who may access them, and who must not.
3. List how an attacker could abuse the change.
4. Ask the user if the access rules are unclear.

## Rules

**Authentication**
- Use a proven library or service. Never invent cryptography or a session scheme.
- Hash passwords with Argon2id, or another method that OWASP currently recommends.
- Keep session tokens out of `localStorage`. Prefer `HttpOnly`, `Secure`, `SameSite` cookies, with CSRF protection.
- Rate-limit sign-in, sign-up, and reset endpoints. Do not reveal whether an account exists.

**Authorization**
- Deny by default. Check the role and the record's owner or tenant on every server request.
- Never trust a role, user ID, or tenant ID sent by the client.
- Scope tenant data inside the query, not after loading it.

**Input and output**
- Validate all external input on the server with a schema. Reject unknown fields.
- Use parameterized queries. Avoid raw HTML rendering.
- Limit request size, page size, and upload type.
- Protect server-side fetches of user-supplied URLs, such as cover images, from SSRF.
- Return only needed fields. Do not expose stack traces or internal errors.

**Data and secrets**
- Collect the least personal data needed. Never log passwords, tokens, or personal data.
- Load secrets from the environment and validate them at startup. Fail if one is missing.
- Never put a secret in frontend code or frontend build variables. Those values are public.
- Never bake secrets into Docker images. Use a secret manager in production.
- Keep seed accounts for development only. Production must not contain default credentials.

**Infrastructure**
- Run containers as a non-root user and expose only needed ports.
- Set security headers, a content security policy, and an explicit CORS allowlist.

## If a secret is exposed

Stop and tell the user. The secret must be revoked and replaced. Deleting it from the latest commit is not enough.

## Before you finish

- Test for a signed-out user, the wrong role, another user's record, and invalid input.
- Read the diff again as an attacker. Look for secrets and missing checks.
- Tell the user about any remaining risk. Do not claim that code is fully secure.
