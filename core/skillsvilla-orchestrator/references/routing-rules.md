# Routing rules

How SkillsVilla finds candidate skills without loading them into context.

## Discovery levels

| Level | What is read | Cost | When |
|---|---|---|---|
| 1 | Catalog metadata via `skillsvilla search` / `plan` (names, descriptions, tags, triggers) | output of one command | every non-trivial task |
| 2 | One skill's metadata and paths: `skillsvilla show <id>` | a few lines per skill | each candidate |
| 3 | Full `SKILL.md` of a selected skill | < 500 lines | each skill you will execute |
| 4 | Files in the skill's `references/` | as needed | only when a step needs the detail |
| 5 | Examples, assets, external docs | as needed | rarely |

The catalog lives in `catalog/skills.json` (bundled skills) and `catalog/upstream/*.json`
(metadata of third-party skills). The CLI searches these files so the agent never has to read
them whole.

## How `plan` selects skills

1. **Intent.** Questions starting with *explain / what is / how does … work / define*, with
   no deliverable verb, return mode `direct`: answer without skills.
2. **Workflows.** Each `workflows/<id>/workflow.json` has triggers in a small DSL:
   `"build|create + app|application"` means one alternative from every `+` group must appear
   in the request; a group starting with `^` must match within the first two content words (so "research X" matches but "build a tool that does research" does not). A matched workflow
   contributes its `required` steps plus optional steps whose `when` keywords appear in the
   request. Workflows can `suppress` other workflows (an agent request is not a generic app)
   and can be `exclusive` (a research request is about a topic, not a build).
3. **Free search** (no workflow matched): field-weighted BM25 over metadata
   (name and triggers weigh most, then tags, capabilities, category, description), plus a bonus
   for multi-word trigger phrases. A skill is selected when its score is at least `4.0` and at
   least 55% of the best score, up to four skills. With a workflow matched, strong free-search
   hits are listed as "also relevant" instead of being selected.
4. **Dependencies.** `depends_on` skills are added automatically.
5. **Order.** `depends_on` edges, input→output artifact handoffs and workflow phase order
   produce stages. Skills in one stage have no dependency on each other.
6. **Coverage.** Domain terms in the request (generic words like *build*, *app*, *modern*
   excluded) are checked against the vocabulary of the selected skills and workflows. Below 50%
   coverage, or with nothing selected, the plan reports **missing expertise** and searches the
   third-party index for candidates.

These are heuristics. The agent reviews the selection (step 4 of the orchestrator) and may drop
or add skills with a stated reason.

## Selection rules

- Select only skills that serve a requested deliverable.
- Prefer a specialized skill over a generic one for the same work.
- Do not combine two skills that do the same job unless the combination adds something
  (for example, an audit skill reviewing what a build skill produced).
- Respect user instructions and project constraints over workflow defaults.
- Never install external skills without explicit authorization.

## Manual fallback (no shell or no Node)

1. Open `catalog/skills.json` and search it for the request's key terms (most hosts can grep;
   otherwise read the `id`, `description`, `triggers` fields only).
2. Check `workflows/*/workflow.json` triggers for a matching multi-skill recipe.
3. Read the full SKILL.md of each chosen skill at its `path`.
4. Order skills by their `inputs`/`outputs` (producers first).
5. Continue with step 5 of the orchestrator.

## Adding domains without changing the router

The router has no hardcoded domain list. A new domain needs only a category in
`catalog/categories.json`, skills with good `triggers`/`tags`, and optionally a workflow.
Rebuild the catalog with `node scripts/build-catalog.mjs`.
