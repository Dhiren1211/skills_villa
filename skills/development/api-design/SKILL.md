---
name: api-design
description: Designs API contracts — resources, endpoints or GraphQL schema, request/response shapes, errors, pagination, authentication, versioning, idempotency and webhooks — documented as OpenAPI or SDL before implementation. Use when designing a new REST or GraphQL API, a public or partner API, webhooks, or when frontend and backend need an agreed contract. Not for implementing the endpoints (backend-development).
license: MIT
---

# API Design

## 1. Purpose

Produce an API contract that is consistent, predictable, evolvable and easy to use correctly,
so frontend, backend and integrators can work in parallel against one source of truth.

## 2. When to Use

- "Design the API for …", "write an OpenAPI spec", "public API", "webhooks for partners".
- Frontend and backend are built separately and need a shared contract.
- An existing API is inconsistent and needs a versioned redesign.

## 3. When Not to Use

- Implementing handlers: `backend-development`.
- A private endpoint used once by the same codebase: define it inline while implementing.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Use cases / consumers | yes | user / `requirements` | Who calls it and for what. |
| Data model | no | `data-model` | Resources usually follow entities, but not 1:1. |
| Style constraints | no | project | REST vs GraphQL, existing conventions, auth provider. |

## 5. Prerequisites

- Tools: none. A validator for OpenAPI (e.g. Redocly CLI or Spectral) if a shell is available.

## 6. Execution Instructions

1. **List consumer use cases** and the calls each needs. Design from use cases, not tables.
2. **Choose the style**: REST for resource-oriented CRUD and public APIs; GraphQL when many
   clients need flexible reads over a graph; RPC-style actions for operations (`POST /invoices/{id}/send`).
3. **Name resources** as plural nouns, consistent casing (pick one: `snake_case` or `camelCase`
   for fields), stable IDs (opaque strings).
4. **Define operations**: methods with correct semantics (GET safe, PUT/DELETE idempotent,
   POST create/action, PATCH partial update), status codes (200, 201 + Location, 204, 400,
   401, 403, 404, 409, 422, 429).
5. **Errors**: one error format for everything, e.g. RFC 9457 Problem Details with a
   machine-readable `type`/`code`, human `detail`, and field-level errors.
6. **Collections**: cursor-based pagination for large or changing lists; filtering and sorting
   parameters; maximum page size.
7. **Auth**: scheme (OAuth 2.0 / bearer tokens / API keys for server-to-server), scopes per
   operation, rate limits and `429` with `Retry-After`.
8. **Idempotency and concurrency**: `Idempotency-Key` header for unsafe retries (payments,
   orders); ETags / `If-Match` for lost-update protection where needed.
9. **Webhooks** (if any): event names, payload schema, signature header, retry policy,
   ordering guarantees (usually none), and an event ID for deduplication.
10. **Versioning and evolution**: additive changes only within a version; deprecation policy.
11. **Write the contract** as OpenAPI 3.1 (or GraphQL SDL) with examples for every operation,
    and validate it if tooling is available.

## 7. Best Practices

- Consistency beats cleverness: the same pattern everywhere.
- Return the created/updated resource representation.
- Timestamps in ISO 8601 UTC; money as integer minor units plus currency code.
- Avoid leaking database structure (internal IDs, join tables) into the contract.

## 8. Common Mistakes

- Verbs in resource paths for plain CRUD (`/getUsers`).
- 200 OK with an error body; inconsistent error shapes.
- Offset pagination on large, frequently changing datasets.
- Floating-point money; ambiguous timestamps without time zones.
- Breaking changes shipped without a version or deprecation period.

## 9. Expected Outputs

`api-contract`: `openapi.yaml` (or `schema.graphql`) with all operations, schemas, errors,
auth, pagination and examples, plus a short design-notes section for decisions.

## 10. Quality Checklist

- [ ] Every consumer use case maps to an operation.
- [ ] Methods and status codes follow HTTP semantics; one error format is used throughout.
- [ ] Lists are paginated with a documented maximum page size.
- [ ] Auth scheme and scopes are defined per operation; rate limiting is documented.
- [ ] Unsafe retryable operations support idempotency keys.
- [ ] Every operation has request/response examples; the spec validates (if tooling available).

## 11. Examples

**Request:** "Design an API so partners can create orders and get status updates."

**Correct execution:** Resources `orders`, `order_items`; `POST /v1/orders` with
`Idempotency-Key`; `GET /v1/orders?cursor=`; Problem Details errors; OAuth client-credentials
with `orders:write`/`orders:read`; webhook `order.status_changed` signed with HMAC, retried with
backoff, carrying `event_id`. OpenAPI 3.1 with examples.

**Incorrect execution:** `POST /createOrder` returning `{"success": false}` with HTTP 200.

## 12. References

- OpenAPI Specification 3.1: https://spec.openapis.org/oas/v3.1.0
- RFC 9457 Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457
- RFC 9110 HTTP Semantics: https://www.rfc-editor.org/rfc/rfc9110
