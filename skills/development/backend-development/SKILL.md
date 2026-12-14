---
name: backend-development
description: Implements server-side application logic — API endpoints, business rules, authentication and authorization, validation, payments and third-party integrations, background jobs and webhooks — with tests and safe error handling. Use when building or changing a backend, server, REST/GraphQL implementation, auth, or payment integration. Not for designing the API contract (api-design) or the schema (database-design).
license: MIT
---

# Backend Development

## 1. Purpose

Build backends that are correct under real-world input, secure by default, observable in
production and easy to change.

## 2. When to Use

- "Build the backend for …", "implement these endpoints", "add login", "integrate Stripe".
- Implementing an `api-contract` on top of a `data-model`.
- Background processing, webhooks, scheduled jobs.

## 3. When Not to Use

- Choosing endpoints, payload shapes and versioning: `api-design`.
- Designing tables, indexes and migrations: `database-design`.
- A dedicated security audit: `security-review` (this skill still writes secure code).

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Behaviour to implement | yes | user / `requirements` | |
| Stack and conventions | yes | project | Detect; do not switch language/framework unasked. |
| API contract | no | `api-contract` | If absent, define endpoints briefly before coding. |
| Data model | no | `data-model` | |

## 5. Prerequisites

- Tools: file editing and a shell to run the server, tests and migrations.
- Secrets come from environment variables or a secret manager; never ask the user to paste
  production credentials into chat.

## 6. Execution Instructions

1. **Read the project**: framework, layering (routes/controllers/services/repositories), ORM,
   config, error handling, logging and test setup. Follow them.
2. **Define the slice**: endpoints or jobs, inputs, outputs, side effects, and authorization
   rule for each ("only members of the project can read its tasks").
3. **Validate at the boundary.** Parse and validate every request body, query and header with a
   schema; reject unknown or malformed input with 400/422 and a clear error body.
4. **Implement business logic** in a layer independent of HTTP so it can be unit-tested.
5. **Authorization on every access**: check the caller's rights to the specific resource
   (object-level), not just that they are logged in. Deny by default.
6. **Data access**: parameterized queries/ORM only; transactions for multi-step writes;
   pagination for lists; avoid N+1 queries.
7. **External calls** (payments, email, APIs): timeouts, retries with backoff for idempotent
   operations, idempotency keys for payments, verify webhook signatures, never trust
   client-reported prices or amounts — compute them server-side.
8. **Errors and logging**: consistent error format; no stack traces or secrets in responses;
   structured logs with request IDs; never log passwords, tokens or full card data.
9. **Tests**: unit tests for logic, integration tests for endpoints including auth failures and
   invalid input. Run them.
10. **Configuration**: document new environment variables (in `.env.example`, without values).

## 7. Best Practices

- Make the right thing the default: secure cookies (`HttpOnly`, `Secure`, `SameSite`), hashed
  passwords (argon2id or bcrypt), rate limits on auth endpoints.
- Keep handlers thin; business logic in services.
- Idempotent handlers for anything retried (webhooks, jobs).
- Use the payment provider's hosted checkout or elements to stay out of PCI card-data scope.

## 8. Common Mistakes

- Checking authentication but not object-level authorization (IDOR).
- Trusting amounts, roles or user IDs sent by the client.
- Unverified webhooks; non-idempotent webhook handlers that double-charge or double-ship.
- Returning raw database errors to clients.
- Secrets committed to the repo.

## 9. Expected Outputs

`backend-code`: implemented endpoints/jobs with validation, authorization, error handling,
tests that pass, and documented configuration.

## 10. Quality Checklist

- [ ] Every endpoint validates input with a schema and rejects invalid input.
- [ ] Every resource access checks object-level authorization; denial is tested.
- [ ] Queries are parameterized; multi-step writes use transactions.
- [ ] External calls have timeouts; payments use idempotency keys; webhooks verify signatures.
- [ ] Errors are consistent and leak no internals; logs contain no secrets.
- [ ] Tests for success, invalid input and unauthorized access pass.
- [ ] New configuration is documented without real values.

## 11. Examples

**Request:** "Add Stripe checkout to our Express app."

**Correct execution:** Server creates a Checkout Session from server-side prices, returns the
URL; webhook endpoint verifies the signature with the raw body, handles
`checkout.session.completed` idempotently (stored event IDs), marks the order paid in a
transaction; tests for signature failure and duplicate events; `STRIPE_SECRET_KEY` and
`STRIPE_WEBHOOK_SECRET` documented in `.env.example`.

**Incorrect execution:** Accepting `amount` from the browser and marking orders paid on the
redirect to the success page.

## 12. References

- OWASP API Security Top 10: https://owasp.org/API-Security/
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- Stripe webhooks best practices: https://docs.stripe.com/webhooks
