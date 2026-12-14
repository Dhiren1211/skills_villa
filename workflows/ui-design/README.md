# UI design

Designing interfaces without (or before) implementing them: dashboards, app screens, flows, redesigns.

## Triggers

Matched by `skillsvilla plan` (see [routing rules](../../core/skillsvilla-orchestrator/references/routing-rules.md)):

- `design|redesign|mockup|wireframe + dashboard|interface|ui|screen|app|component|form|layout|onboarding|flow|admin panel`

## Phases

### Design

| Skill | Included | Why |
|---|---|---|
| [ui-ux-design](../../skills/design/ui-ux-design/SKILL.md) | always | Flows, layout, hierarchy and states. |
| [design-system](../../skills/design/design-system/SKILL.md) | if the request mentions: "premium", "polished", "beautiful", "modern", "brand", "design system", "consistent", "saas", "dark mode", "style guide" | Premium or consistent visual language needs tokens and component specs. |

### Validation

| Skill | Included | Why |
|---|---|---|
| [accessibility](../../skills/design/accessibility/SKILL.md) | always | Every interface design is reviewed for accessibility. |

## Execution

Phases run in order. Within a phase, skills are ordered by their input/output handoffs; skills with no dependency on each other may run in parallel if the host supports it. Try it:

```bash
node bin/skillsvilla.mjs plan "<your request>"
```
