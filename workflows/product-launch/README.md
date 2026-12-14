# Product launch campaign

Go-to-market and launch campaigns for products and features: audience, positioning, copy, search presence and growth.

## Triggers

Matched by `skillsvilla plan` (see [routing rules](../../core/skillsvilla-orchestrator/references/routing-rules.md)):

- `launch|go to market|gtm|promote|market + campaign|product|saas|app|feature|startup|plan`
- `marketing campaign|launch campaign|marketing plan|marketing strategy`

This workflow is **exclusive**: when it matches, other workflows and free-search matches are not selected.

## Phases

### Research

| Skill | Included | Why |
|---|---|---|
| [audience-research](../../skills/marketing/audience-research/SKILL.md) | always | Know exactly who the launch is for and their words. |

### Strategy

| Skill | Included | Why |
|---|---|---|
| [marketing-strategy](../../skills/marketing/marketing-strategy/SKILL.md) | always | Positioning, messaging, channels, calendar and KPIs. |

### Assets

| Skill | Included | Why |
|---|---|---|
| [keyword-research](../../skills/seo/keyword-research/SKILL.md) | always | Launch pages and content should target real search demand. |
| [copywriting](../../skills/marketing/copywriting/SKILL.md) | always | Landing page, emails and posts for the campaign. |
| [seo-content](../../skills/seo/seo-content/SKILL.md) | if the request mentions: "blog", "content", "articles", "organic" | Supporting articles for organic reach. |

### Growth

| Skill | Included | Why |
|---|---|---|
| [growth-marketing](../../skills/marketing/growth-marketing/SKILL.md) | always | Post-launch experiments, funnel metrics and decision rules. |

## Execution

Phases run in order. Within a phase, skills are ordered by their input/output handoffs; skills with no dependency on each other may run in parallel if the host supports it. Try it:

```bash
node bin/skillsvilla.mjs plan "<your request>"
```
