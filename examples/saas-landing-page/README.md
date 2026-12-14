# Example: SaaS landing page (composed plan)

```bash
node bin/skillsvilla.mjs plan "Build a SaaS landing page with strong copy and good SEO" --no-external
```

Full output: [plan.txt](plan.txt).

What the plan contains:

1. **Workflow match.** The request matches the `website-development` trigger (`build ... + landing page`). The `full-stack-application` workflow does not match: its trigger needs an app, platform, product or tool, not just the word "SaaS".
2. **Selected skills.** Seven are selected: ui-ux-design, copywriting, frontend-development, accessibility, technical-seo, on-page-seo and testing-strategy. Each one comes with the reason it was selected and the path to its SKILL.md.
3. **Stages from data handoffs.** Phase labels are not used for ordering here. Design and copy are independent, so they share stage 1. The frontend needs both `ux-spec` and `copy`, so it comes second. The four checks all consume `frontend-code`, so they run together in stage 3.
4. **Coverage.** Coverage is 80%. "strong" is the only uncovered term, and it describes the copy rather than naming a skill area, so the plan does not report missing expertise.

When the orchestrator skill runs this plan, it reads each SKILL.md before acting. It executes the stages in order and checks each deliverable against `skillsvilla checklist <id>`. Its report uses the format in [verify-report](../verify-report/README.md).
