# Website development

Marketing sites, landing pages, homepages and content websites: from copy and design to a fast, accessible, search-ready implementation.

## Triggers

Matched by `skillsvilla plan` (see [routing rules](../../core/skillsvilla-orchestrator/references/routing-rules.md)):

- `build|create|make|develop|design|launch|code + website|landing page|homepage|marketing site|web page|webpage|site`

## Phases

### Planning

| Skill | Included | Why |
|---|---|---|
| [product-planning](../../skills/development/product-planning/SKILL.md) | if the request mentions: "new product", "startup", "mvp", "scratch" | Define audience, goals and page scope when the product itself is new. |

### Design

| Skill | Included | Why |
|---|---|---|
| [ui-ux-design](../../skills/design/ui-ux-design/SKILL.md) | always | Page structure, sections, hierarchy and responsive behaviour. |
| [design-system](../../skills/design/design-system/SKILL.md) | if the request mentions: "premium", "brand", "design system", "polished", "consistent", "multiple pages", "style guide" | Consistent visual language when quality or brand consistency is explicit. |
| [copywriting](../../skills/marketing/copywriting/SKILL.md) | if the request mentions: "landing page", "homepage", "marketing site", "saas", "launch", "conversion", "copy", "sales page" | Marketing pages live or die by their copy. |

### Development

| Skill | Included | Why |
|---|---|---|
| [frontend-development](../../skills/development/frontend-development/SKILL.md) | always | Implement the pages. |
| [backend-development](../../skills/development/backend-development/SKILL.md) | if the request mentions: "payment", "checkout", "login", "account", "ecommerce", "store", "cms", "database", "booking" | Forms, accounts, payments or dynamic data need server logic. |

### Optimization

| Skill | Included | Why |
|---|---|---|
| [accessibility](../../skills/design/accessibility/SKILL.md) | always | Public websites must be usable by everyone (WCAG 2.2 AA). |
| [technical-seo](../../skills/seo/technical-seo/SKILL.md) | if the request mentions: "seo", "search", "organic", "google", "rank", "landing page", "marketing site", "saas", "ecommerce", "blog" | Public pages should be crawlable, indexable and fast. |
| [on-page-seo](../../skills/seo/on-page-seo/SKILL.md) | if the request mentions: "seo", "search", "organic", "rank", "landing page", "marketing site", "saas" | Titles, headings and content aligned with target queries. |

### Validation

| Skill | Included | Why |
|---|---|---|
| [testing-strategy](../../skills/development/testing-strategy/SKILL.md) | always | Verify forms, links and critical paths before launch. |
| [security-review](../../skills/security/security-review/SKILL.md) | if the request mentions: "payment", "checkout", "login", "account", "ecommerce", "personal data" | Payments, accounts and personal data need a security pass. |

## Execution

Phases run in order. Within a phase, skills are ordered by their input/output handoffs; skills with no dependency on each other may run in parallel if the host supports it. Try it:

```bash
node bin/skillsvilla.mjs plan "<your request>"
```
