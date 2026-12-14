---
name: database-design
description: Designs database schemas — entities, relationships, constraints, indexes for real query patterns, and reversible migrations — for relational (PostgreSQL, MySQL, SQLite) or document stores. Use when starting an app that stores data, when asked for a schema, data model, ERD or migrations, or when queries are slow or data integrity is failing.
license: MIT
---

# Database Design

## 1. Purpose

Model data so that it stays correct (constraints enforce the rules), queries stay fast (indexes
follow access patterns) and the schema can evolve safely (migrations).

## 2. When to Use

- New application or feature that persists data.
- "Design the schema / data model / ERD", "write migrations".
- Slow queries, duplicate or orphaned data, painful schema changes.

## 3. When Not to Use

- Analytics warehouse modelling (star schemas, dbt) beyond simple reporting tables.
- Pure key-value caching decisions.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Entities and rules | yes | user / `requirements` | |
| Main read/write patterns | yes | requirements / API | Indexes depend on them; estimate if unknown. |
| Database engine and ORM | no | project | Default PostgreSQL for new relational projects. |
| Data volume and retention | no | user | |

## 5. Prerequisites

- Tools: a shell to run migrations against a local/test database when available.

## 6. Execution Instructions

1. **List entities, attributes and relationships** (1:1, 1:N, M:N) from the requirements.
2. **Choose the store.** Relational by default when data is related and integrity matters.
   Document store only when records are self-contained aggregates with flexible shape.
3. **Normalize to 3NF**, then denormalize deliberately where a measured read pattern needs it,
   documenting why.
4. **Keys**: surrogate primary keys (UUIDv7/ULID or bigint identity); natural uniqueness via
   unique constraints (e.g. `UNIQUE (team_id, email)`).
5. **Constraints**: `NOT NULL` by default, foreign keys with explicit `ON DELETE` behaviour,
   `CHECK` constraints for enumerations and ranges, unique constraints for business rules.
6. **Types**: `timestamptz` for times (UTC), `numeric`/integer minor units for money, text with
   length checks where meaningful, `jsonb` only for truly schemaless parts.
7. **Indexes from access patterns**: list the top queries, then index their filter/join/sort
   columns (composite indexes in selectivity/equality-first order). Index every foreign key used
   in joins. Avoid speculative indexes.
8. **Multi-tenancy and lifecycle**: tenant key on every tenant-owned table (and consider row-level
   security), soft delete vs hard delete, audit columns (`created_at`, `updated_at`), retention.
9. **Migrations**: reversible, small, one concern each. For large tables: add nullable column →
   backfill in batches → add constraint; create indexes concurrently where supported.
10. **Document** the ERD (Mermaid `erDiagram` is fine), key decisions and the query → index map.
11. **Verify**: apply migrations to an empty database, roll back, re-apply; run the main queries
    with `EXPLAIN` if data is available.

## 7. Best Practices

- Let the database enforce invariants; application checks alone drift.
- Name consistently: plural `snake_case` tables, `<entity>_id` foreign keys.
- Keep migrations forward-compatible with the running application version during deploys.

## 8. Common Mistakes

- Missing foreign keys "for flexibility", producing orphaned rows.
- Floats for money; timestamps without time zone.
- Comma-separated IDs in a text column instead of a join table.
- Indexes on every column, or none on foreign keys.
- Destructive migrations (drop/rename) without a backfill and rollback plan.

## 9. Expected Outputs

`data-model`: schema (migrations or DDL in the project's tool), an ERD, the query→index map, and
decision notes (store choice, denormalizations, tenancy, deletion policy).

## 10. Quality Checklist

- [ ] Every relationship is enforced with a foreign key and explicit ON DELETE rule.
- [ ] Business uniqueness rules are unique constraints; enumerations/ranges have CHECKs.
- [ ] Money and time use correct types (minor units/numeric; timestamptz).
- [ ] Each top query has a supporting index; foreign keys used in joins are indexed.
- [ ] Migrations apply to an empty database and roll back cleanly.
- [ ] Tenancy, soft-delete and retention decisions are documented.

## 11. Examples

**Request:** "Design the database for a task management app."

**Correct execution:** Tables `users`, `teams`, `team_members (team_id, user_id, role)`,
`projects (team_id)`, `tasks (project_id, assignee_id, status CHECK, due_at timestamptz,
position)`, `comments (task_id, author_id)`. Indexes: `tasks (project_id, status, position)`
for board view, `tasks (assignee_id, due_at)` for My Tasks. ON DELETE CASCADE from project to
tasks, SET NULL for assignee. Migrations applied and rolled back locally.

**Incorrect execution:** One `tasks` table with `assignees TEXT` holding comma-separated names.

## 12. References

- PostgreSQL documentation, constraints: https://www.postgresql.org/docs/current/ddl-constraints.html
- PostgreSQL documentation, indexes: https://www.postgresql.org/docs/current/indexes.html
- Use The Index, Luke (SQL indexing guide): https://use-the-index-luke.com/
