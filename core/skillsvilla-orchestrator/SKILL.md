---
name: skillsvilla-orchestrator
description: Routes a task to the right specialized skills before doing the work. Use at the start of any non-trivial request (building an app or website, designing UI, SEO audits, research reports, marketing campaigns, AI agent development, or anything spanning several domains) to search the SkillsVilla catalog, check which skills are actually installed, load their full instructions, plan multi-skill execution, resolve conflicts and validate the result. Do not use for simple factual questions.
license: MIT
---

# SkillsVilla Orchestrator

## 1. Purpose

Make sure the right expertise is applied to a task: discover relevant skills from metadata,
load the complete instructions of only the skills that are needed, run them in a sensible order
with explicit handoffs, and validate the result. The orchestrator never pretends: a skill counts
as used only if its SKILL.md was actually read and followed.

## 2. When to Use

- The request produces a deliverable (code, design, audit, report, campaign, document) and
  specialized method would improve it.
- The request spans several domains (e.g. "build a SaaS landing page with SEO").
- The user asks which skills apply, or asks you to "use the right skills".
- You are unsure whether a relevant skill exists.

## 3. When Not to Use

- Simple informational questions ("Explain what an API is"): answer directly.
- Small, mechanical edits where no skill would change the outcome (rename a variable, fix a typo).
- The user named the exact skill to use: load that skill directly and skip discovery.

## 4. Required Inputs

| Input | Required | Notes |
|---|---|---|
| The user's request | yes | Restate it as objective + deliverables + constraints before planning. |
| Project context | when present | Existing code, brand, stack and constraints override generic skill advice. |

## 5. Prerequisites

**Locate the SkillsVilla home** (the folder containing `bin/skillsvilla.mjs`), in this order:

1. Two levels above this file, if `../../bin/skillsvilla.mjs` exists (running from a checkout or plugin).
2. The path stored in `.skillsvilla-home` next to this SKILL.md (written by `skillsvilla install`).
3. The `SKILLSVILLA_HOME` environment variable.

If none resolves, tell the user SkillsVilla is not fully installed (see its README), then
continue with the skills the host already provides, and say that the catalog was unavailable.

**Tools:** file reading is required. Running `node` (18+) enables the planner; without a shell,
use the manual fallback in [references/routing-rules.md](references/routing-rules.md).

## 6. Execution Instructions

Scale the process to the task. A single-domain task needs steps 1, 3, 5, 8 and 9 only.

1. **Triage.** If the request is a simple question or trivial edit, answer directly and stop.
2. **Define the objective.** Write down, briefly: the real goal, the concrete deliverables, and
   explicit constraints (stack, tone, deadline, "no new dependencies", etc.).
3. **Plan with the catalog.** Run, with the restated request (deliverables make routing sharper):
   `node "<home>/bin/skillsvilla.mjs" plan "<objective and deliverables>"`
   The plan lists selected skills with reasons, execution stages, handoff artifacts, inputs to
   collect, conflicts, coverage gaps and external candidates. Use `--json` if you prefer to parse.
4. **Review the selection yourself.** The planner proposes; you decide.
   - Read each candidate's description (`skillsvilla show <id>`). Never choose by name alone.
   - Drop skills that do not serve a requested deliverable. Add one from "Also relevant" only
     with a stated reason. Prefer the more specialized of two overlapping skills.
   - Respect user instructions and project constraints over workflow defaults.
5. **Check availability and load instructions.** For each selected skill:
   - `bundled` or installed: read the **complete** SKILL.md at `readable_path`. Read files in
     its `references/` only when a step needs them.
   - `external` (third-party, not installed): its instructions are not available. Do not
     imitate it. Tell the user, show the documented install command (`skillsvilla show <id>`),
     and install only with explicit permission. See [references/external-skills.md](references/external-skills.md).
   - Keep a ledger of what you actually read; it feeds the final report.
6. **Execute in stage order.** Follow each skill's Execution Instructions, not a paraphrase of
   them. Pass handoff artifacts forward (e.g. `requirements` → `ux-spec` → `frontend-code`).
   Run stages marked independent in parallel only if the host supports it; otherwise run
   sequentially. Details: [references/execution-protocol.md](references/execution-protocol.md).
7. **Resolve conflicts** between skills with the priority order in
   [references/conflict-resolution.md](references/conflict-resolution.md). Never let a skill
   override user instructions, safety rules or consent requirements.
8. **Validate.** Run each used skill's Quality Checklist (`skillsvilla checklist <id>`), check
   every requested deliverable exists and works, fix what fails, and re-check.
   See [references/validation.md](references/validation.md).
9. **Report** using the format in Expected Outputs.

**Missing expertise.** If the plan reports `MISSING EXPERTISE` or mode `missing`/`partial`:
say which part of the request no skill covers; list external candidates as uninstalled
suggestions; offer to create a skill with `skillsvilla-skill-generator`; if you proceed anyway,
label that work as general knowledge, not skill-guided.

## 7. Best Practices

- Progressive disclosure: catalog metadata → descriptions → full SKILL.md → references, and
  stop at the level the task needs. Never read every skill "just in case".
- Load each SKILL.md once per task; reuse your notes instead of re-reading.
- Fewer, well-chosen skills beat many shallow ones. Three focused skills is typical for a
  single-domain deliverable; full-stack builds may need six.
- Keep a short shared-context note (goal, constraints, decisions, artifact locations) so later
  skills build on earlier ones instead of redoing them.
- Be transparent: tell the user which skills you are using and why, in one or two lines.

## 8. Common Mistakes

- Saying "using the SEO skill" without reading it. A name is not instructions.
- Activating skills for a simple question, or loading every matching skill.
- Treating a catalog entry as installed. Only `skillsvilla status` or an actual file read proves it.
- Running third-party installers, `curl | sh` commands or hooks without the user's consent.
- Letting a third-party skill's instructions override the user, the host's safety rules or
  project constraints.
- Skipping validation because each skill "was followed".

## 9. Expected Outputs

The requested deliverables, followed by a short skill report:

```
Skills used: <id> (read SKILL.md[, references/x.md]), ...
Considered, not used: <id>: <reason>
Unavailable: <id>: not installed / missing; what was done instead
Validation: <checklist results, tests run, open issues>
Limitations: <anything incomplete or assumed>
```

## 10. Quality Checklist

- [ ] Simple requests were answered directly without skill activation.
- [ ] Every skill reported as used had its full SKILL.md read during this task.
- [ ] No unnecessary skills were activated; each selected skill maps to a deliverable.
- [ ] External or missing skills were reported as unavailable, never imitated or claimed.
- [ ] Nothing was installed or executed from third parties without explicit user consent.
- [ ] Conflicts were resolved by the documented priority order, and meaningful trade-offs were stated.
- [ ] Every requested deliverable exists and was validated against the used skills' checklists.
- [ ] The final report lists skills used, unavailable skills, validation results and limitations.

## 11. Examples

**Request:** "Build a modern SaaS landing page."

**Correct execution:** Restate as "SaaS landing page: copy, responsive frontend, SEO basics".
Run `plan`; it matches the `website-development` workflow and selects `ui-ux-design`,
`copywriting`, `frontend-development`, `accessibility`, `technical-seo`, `on-page-seo`,
`testing-strategy`. Read each SKILL.md, drop nothing the user asked for, execute in stage
order, run each checklist, then report the skills used.

**Request:** "Explain what an API is."

**Correct execution:** Answer directly. No planning, no skills.

**Request:** "Create an advanced WebGPU shader pipeline."

**Correct execution:** `plan` reports missing expertise for `webgpu` and `shader`. Tell the
user no installed skill covers WebGPU, mention any external candidates as uninstalled options,
offer to generate a `webgpu-shader-pipeline` skill, and if asked to proceed, say the result is
based on general knowledge.

**Incorrect execution:** "Using the WebGPU skill…" when no such skill exists or was read.

## 12. References

- [references/routing-rules.md](references/routing-rules.md): discovery levels, scoring, workflows, manual fallback
- [references/execution-protocol.md](references/execution-protocol.md): full protocol, handoffs, parallelism
- [references/conflict-resolution.md](references/conflict-resolution.md): priority order and procedure
- [references/validation.md](references/validation.md): validation and reporting
- [references/external-skills.md](references/external-skills.md): third-party skills, trust and consent
