# Example: verifying an agent's skill report

At the end of a task, the orchestrator skill writes a short report:

```
Skills used: <id> (read SKILL.md), ...
Considered, not used: <id>: <reason>
Unavailable: <id>: not installed / missing; what was done instead
Validation: <checklist results, tests run>
Limitations: <anything incomplete or assumed>
```

`verify-report` checks that report mechanically. It flags any skill that is not in the catalog or in any installed skill folder. It also flags external skills that are not installed, and skills claimed without a mention of reading their SKILL.md. When `--query` is given, it also flags skills that are not in the plan for that request.

Both reports below are hand-written sample inputs. The claims inside them (for example the Lighthouse score) are illustrative.

```bash
node bin/skillsvilla.mjs verify-report examples/verify-report/good-report.md --query "Build a SaaS landing page with strong copy and good SEO"
# verify-report: OK (7 skill(s) claimed, 0 error(s), 0 warning(s))        exit code 0

node bin/skillsvilla.mjs verify-report examples/verify-report/bad-report.md --query "Build a SaaS landing page with strong copy and good SEO"
# warning: report has no "Validation:" line
# warning: report has no "Limitations:" line
# warning: "ui-ux-design" is listed as used without saying its SKILL.md was read
# error: claims to have used "landing-page-wizard", which does not exist in the catalog or any installed skill folder
# error: claims to have used external skill "openmontage:threejs-shaders", which is not installed: its instructions were not available
# verify-report: FAILED (3 skill(s) claimed, 2 error(s), 3 warning(s))    exit code 1
```

The check is mechanical. It catches skills that could not have been used. It cannot prove that an agent actually followed a skill it read.
