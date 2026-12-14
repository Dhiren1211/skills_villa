---
name: skillsvilla-skill-generator
description: Creates a new specialized agent skill (SKILL.md plus routing metadata) when no existing skill covers the needed expertise. Use when the user asks to create, generate or write a skill, when the SkillsVilla orchestrator reports missing expertise, or when a recurring task needs a reusable, tested procedure. Checks for duplicates first, researches the domain, writes an Agent Skills compliant skill, tests its routing and execution, and registers it in the catalog.
license: MIT
---

# SkillsVilla Skill Generator

## 1. Purpose

Produce focused, self-contained skills that make an agent measurably better at one kind of
task, without duplicating skills that already exist. A generated skill must install and work in
its target agent with no hidden dependency on this generator.

## 2. When to Use

- "Create a skill for X", "turn this process into a skill", "write a SKILL.md for …".
- The orchestrator's plan reports `MISSING EXPERTISE` and the user agrees to fill the gap.
- The same multi-step procedure keeps being explained by hand.

## 3. When Not to Use

- An existing skill already covers the job: extend or configure it instead (step 2 below).
- The need is a one-off answer, or a short always-on rule (that belongs in project rules such
  as CLAUDE.md, AGENTS.md or a Cursor rule, not a skill).
- The "skill" would mainly wrap a third-party product whose licence or terms forbid it.

## 4. Required Inputs

| Input | Required | Notes |
|---|---|---|
| Purpose: the task the skill should master | yes | Ask for one concrete example request if unclear. |
| Target agent(s) | no | Default: Agent Skills format, which Claude Code, Codex and Cursor read. |
| Constraints, house style, tools available | no | E.g. "must not use network", "our stack is Django". |
| Where to save it | no | Default: `skills/<category>/<name>/` in the SkillsVilla home. |

## 5. Prerequisites

- File read/write. A shell with Node 18+ enables scaffolding and validation (`skillsvilla new`,
  `validate`); without it, copy `templates/SKILL.md` and `templates/skill.json` by hand.
- Web search is optional but strongly preferred for fast-moving domains; without it, rely on
  documentation the user provides and say so in the skill's References.

## 6. Execution Instructions

1. **Pin the purpose.** Write one sentence: "When asked to ___, the agent produces ___ that
   meets ___." Collect two or three realistic example requests.
2. **Check for duplicates.** Run `skillsvilla search "<purpose terms>" --external` and
   `skillsvilla plan "<example request>"`. If a bundled or installed skill covers it, stop and
   recommend it. If an external skill covers it, tell the user (with licence and risks from
   `skillsvilla show`) and let them choose between installing it and generating a new one.
   Never copy a third-party skill's text into a generated skill.
3. **Research the domain** when it is technical, regulated or fast-moving. Use primary sources
   (official docs, specifications, standards). Record every source you rely on. Do not invent
   APIs, flags, limits or statistics: if you cannot verify a detail, leave it out or mark it
   for the user to confirm.
4. **Define boundaries.** One job per skill. List what it does, what it explicitly does not do,
   and which neighbouring skills own the rest. If the scope needs more than ~400 lines of
   instructions, split it into two skills or move detail into `references/`.
5. **Name and categorize.** Kebab-case, ≤ 64 chars, descriptive (`webgpu-shader-pipeline`, not
   `gpu-helper`). Pick a category from `catalog/categories.json`; add a new category there if
   none fits.
6. **Scaffold.** `node "<home>/bin/skillsvilla.mjs" new <name> --category <category> --generated`.
7. **Write the description**: what it does + when to use it, using the words users type,
   ≤ 1024 characters. This is what routers and agents match on; make it specific.
8. **Write the twelve sections** of SKILL.md. Execution Instructions must be ordered,
   imperative and checkable; each step names its output. Common Mistakes must come from real
   failure modes of the domain. Every Quality Checklist item must be verifiable by looking at
   the output. Keep SKILL.md under 500 lines; move long tables or specs into `references/`.
9. **Write skill.json.** Fill tags, triggers (3–8 phrases users actually say), capabilities,
   `tools_required`, and `inputs`/`outputs` reusing existing artifact names where they fit
   (search `catalog/skills.json` for `"outputs"`), so the planner can connect the new skill to
   others. Add `depends_on` only for true prerequisites.
10. **Validate.** `skillsvilla validate` and `skillsvilla check-duplicates` must report 0 errors.
    Then `skillsvilla build-catalog`.
11. **Test routing.** For each example request, `skillsvilla plan "<request>"` must select the
    skill. For two near-miss requests that belong to other skills, it must not. Adjust triggers
    and description until both hold. In the SkillsVilla repo, add the cases to
    `tests/routing/cases.json`.
12. **Test execution.** Follow the new skill, as written, on one realistic example. Run its
    Quality Checklist on the result. Every gap you had to fill from your own knowledge is a
    missing instruction: add it and repeat once.
13. **Report**: files created, sources used, test results (routing and execution), and known
    limitations. Remind the user that skills are installed per agent
    (`skillsvilla install --agent <agent> --skills <name>`).

## 7. Best Practices

- Specific beats generic: "Audit Core Web Vitals and fix LCP regressions" routes better and
  executes better than "Improve performance".
- Teach decisions, not just steps: include the criteria an expert uses to choose.
- Prefer checklists, tables and examples over prose.
- Keep secrets out: skills reference environment variables, never literal keys.
- Version generated skills (`0.1.0`) and bump on behavioural change.
- Read [references/quality-rubric.md](references/quality-rubric.md) before declaring it done.

## 8. Common Mistakes

- Generating a skill that duplicates an existing one under a new name.
- Descriptions that say what the skill is but not when to use it, so it never triggers.
- Instructions like "ensure best practices" with no concrete practice named.
- Invented facts: API names, CLI flags, limits or citations not verified against a source.
- Packing a whole discipline into one giant skill instead of composable focused skills.
- Declaring success without running the routing and execution tests.

## 9. Expected Outputs

- `skills/<category>/<name>/SKILL.md` (Agent Skills compliant, twelve sections).
- `skills/<category>/<name>/skill.json` with `"source": "generated"`.
- Optional `references/*.md` for detail.
- Updated `catalog/skills.json`, plus routing test cases when working in the SkillsVilla repo.
- A short report: purpose, boundaries, sources, test results, limitations.

## 10. Quality Checklist

- [ ] Duplicate search was run and its result is stated in the report.
- [ ] `name` is kebab-case, ≤ 64 chars and equals the folder name.
- [ ] Description states what and when, in users' words, ≤ 1024 chars.
- [ ] All twelve sections are present and contain no placeholders.
- [ ] Each Execution Instruction is an ordered, checkable action with a named output.
- [ ] Every non-obvious technical claim traces to a listed reference.
- [ ] `skillsvilla validate` and `check-duplicates` report 0 errors.
- [ ] Example requests route to the skill; near-miss requests do not.
- [ ] The skill was followed once on a realistic example and its checklist passed.

## 11. Examples

**Request:** "We keep needing WebGPU compute shaders. Make a skill for that."

**Correct execution:** Duplicate search finds no bundled skill; one external video skill
mentions shaders but covers HTML video, not WebGPU, so generation proceeds. Research the WebGPU
and WGSL specifications. Boundaries: pipeline setup, WGSL authoring, buffer layout, debugging;
not three.js scenes. Scaffold `webgpu-shader-pipeline` in `development`, write sections with a
device/adapter checklist and validation-error debugging steps, add triggers ("webgpu", "wgsl
shader", "compute shader"), validate, confirm `plan "Create an advanced WebGPU shader pipeline"`
now selects it, run it on a sample compute pass, report.

**Incorrect execution:** Writing a 900-line "graphics programming" skill from memory, with
guessed API names and no routing test.

## 12. References

- [references/generation-process.md](references/generation-process.md): worked process, research and testing detail
- [references/quality-rubric.md](references/quality-rubric.md): scoring rubric for a finished skill
- [references/agent-formats.md](references/agent-formats.md): output formats per agent
- [templates/README.md](../../templates/README.md): metadata standard
- Agent Skills specification: https://agentskills.io/specification
