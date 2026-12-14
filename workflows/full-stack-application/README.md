# Full-stack application

Web applications with users, data and business logic (task managers, CRMs, booking systems, internal tools, e-commerce): plan, design, build and test end to end.

## Triggers

Matched by `skillsvilla plan` (see [routing rules](../../core/skillsvilla-orchestrator/references/routing-rules.md)):

- `build|create|make|develop|code|implement + app|application|web app|webapp|platform|portal|crm|software|management system|internal tool|fullstack|backend`
- `build|develop + saas + app|application|platform|product|tool`
- `build|create|make|develop|launch + ecommerce|online store|marketplace|shop`

## Phases

### Planning

| Skill | Included | Why |
|---|---|---|
| [product-planning](../../skills/development/product-planning/SKILL.md) | always | Scope the MVP, users and acceptance criteria before building. |
| [database-design](../../skills/development/database-design/SKILL.md) | always | Applications persist data; model it with constraints and indexes. |
| [api-design](../../skills/development/api-design/SKILL.md) | if the request mentions: "api", "mobile app", "third-party integration", "public api", "webhook", "partners", "separate clients" | A contract is needed when there are external consumers or separate clients. |

### Design

| Skill | Included | Why |
|---|---|---|
| [ui-ux-design](../../skills/design/ui-ux-design/SKILL.md) | always | Flows and screens for the core tasks. |
| [design-system](../../skills/design/design-system/SKILL.md) | if the request mentions: "premium", "brand", "design system", "polished", "beautiful", "consistent" | A token system when polish or brand consistency is requested. |

### Development

| Skill | Included | Why |
|---|---|---|
| [backend-development](../../skills/development/backend-development/SKILL.md) | always | Business logic, persistence, auth. |
| [frontend-development](../../skills/development/frontend-development/SKILL.md) | always | The user interface. |

### Optimization

| Skill | Included | Why |
|---|---|---|
| [accessibility](../../skills/design/accessibility/SKILL.md) | if the request mentions: "accessible", "accessibility", "wcag", "a11y", "public sector", "government" | Explicit accessibility requirement or public-sector/consumer audience. |
| [technical-seo](../../skills/seo/technical-seo/SKILL.md) | if the request mentions: "seo", "search", "organic", "ecommerce", "online store", "marketplace" | Public, indexable pages (stores, marketplaces, marketing pages). |

### Validation

| Skill | Included | Why |
|---|---|---|
| [testing-strategy](../../skills/development/testing-strategy/SKILL.md) | always | Risk-based tests for the critical paths. |
| [security-review](../../skills/security/security-review/SKILL.md) | if the request mentions: "payment", "checkout", "stripe", "login", "authentication", "auth", "personal data", "pii", "multi-tenant", "ecommerce", "medical", "financial" | Payments, authentication, personal data or multi-tenant data need a security review. |

## Execution

Phases run in order. Within a phase, skills are ordered by their input/output handoffs; skills with no dependency on each other may run in parallel if the host supports it. Try it:

```bash
node bin/skillsvilla.mjs plan "<your request>"
```
