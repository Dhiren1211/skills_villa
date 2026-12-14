# SEO audit and improvement

Diagnose and improve organic search performance: technical health, keyword targeting, page optimization and content.

## Triggers

Matched by `skillsvilla plan` (see [routing rules](../../core/skillsvilla-orchestrator/references/routing-rules.md)):

- `audit|improve|optimize|increase|boost|fix|grow|review|analyze + seo|organic|search ranking|ranking|search traffic|search performance|search visibility|google`
- `seo audit|seo strategy|seo plan`

## Phases

### Research

| Skill | Included | Why |
|---|---|---|
| [technical-seo](../../skills/seo/technical-seo/SKILL.md) | always | Technical health first: content cannot rank if it cannot be crawled and indexed. |
| [keyword-research](../../skills/seo/keyword-research/SKILL.md) | always | Know which queries matter and which page should win each. |

### Optimization

| Skill | Included | Why |
|---|---|---|
| [on-page-seo](../../skills/seo/on-page-seo/SKILL.md) | always | Align existing pages with their target queries. |
| [seo-content](../../skills/seo/seo-content/SKILL.md) | if the request mentions: "content", "organic", "traffic", "blog", "performance", "grow", "articles" | New or refreshed content to capture organic demand. |

## Execution

Phases run in order. Within a phase, skills are ordered by their input/output handoffs; skills with no dependency on each other may run in parallel if the host supports it. Try it:

```bash
node bin/skillsvilla.mjs plan "<your request>"
```
