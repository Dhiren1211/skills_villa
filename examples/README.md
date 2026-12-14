# Examples

Every output in this folder came from the real CLI in this repository (`node bin/skillsvilla.mjs ...`). None of it was written by hand, except the two sample agent reports under `verify-report/`. Those two are inputs, written by hand on purpose.

| Example | What it shows |
|---|---|
| [saas-landing-page](saas-landing-page/README.md) | A composed plan: the workflow is matched, then skills are selected, staged, handed off and validated |
| [missing-skill](missing-skill/README.md) | A request the catalog does not cover: the gap is reported honestly and external candidates are listed but not installed |
| [verify-report](verify-report/README.md) | Checking an agent's "Skills used:" report against the catalog and the plan |

Regenerate any of them yourself:

```bash
node bin/skillsvilla.mjs plan "Build a SaaS landing page with strong copy and good SEO" --no-external
node bin/skillsvilla.mjs plan "Build a WebGPU shader pipeline for particle effects"
node bin/skillsvilla.mjs plan "What is the difference between REST and GraphQL?"
```

The last command prints `Mode: direct`. Informational questions are answered without loading any skill.

Absolute paths depend on your machine. In `saas-landing-page/plan.txt` they are shortened to `<home>/`. The "not installed in any agent" lines show the result of a read-only scan of the machine that produced the output.
