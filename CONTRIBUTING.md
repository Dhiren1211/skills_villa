# Contributing to SkillsVilla

You need Node 18.17 or newer and nothing else. Run `npm run check` before every pull request. It regenerates and compares the catalog, then validates skills, workflows, sources and docs. It also checks for duplicates and runs all tests.

## Adding a skill

1. Scaffold it:
   ```bash
   node bin/skillsvilla.mjs new my-skill --category development
   ```
   This creates `skills/development/my-skill/SKILL.md` and `skill.json` from [templates/](templates/README.md).
2. Fill in all 12 sections of SKILL.md. Validation fails while any `{{placeholder}}` or `TODO(skillsvilla)` marker remains. Keep the file under 500 lines. Move long material into `references/`, one level deep.
3. Fill in `skill.json`. The metadata standard is described in [templates/README.md](templates/README.md).
   - **Routing:**
     - `triggers`: phrases users actually type.
     - `tags` and `capabilities`.
     - `phase`.
   - **Composition:**
     - `inputs`: artifact names; a trailing `?` marks an input as optional.
     - `outputs`.
     - `depends_on` and `recommends`.
     - `conflicts`, each with `skill`, `topic` and `resolution`.
4. Name the inputs and outputs carefully. The planner orders skills by matching one skill's `outputs` to another's `inputs`, so use existing artifact names (`ux-spec`, `frontend-code`, `copy`, and so on) wherever they fit.
5. Run:
   ```bash
   node bin/skillsvilla.mjs build-catalog
   node bin/skillsvilla.mjs validate
   node bin/skillsvilla.mjs check-duplicates
   node bin/skillsvilla.mjs plan "<a request your skill should handle>"
   ```
6. Add a routing case to [tests/routing/cases.json](tests/routing/cases.json): a request that should select the new skill. Add a near-miss too if the triggers could overlap with another skill.

Rules for skill content:

- Write your own guidance. Do not paste in text from third-party skills, books or docs. Cite them in `## 12. References` with a link instead.
- Only reference URLs you have opened. `node scripts/check-external-links.mjs` checks them.
- Do not claim that a tool, API or agent feature exists unless you have checked it.

## Adding or changing a workflow

A workflow is the file `workflows/<id>/workflow.json`. It holds:

- `triggers`: the `a|b + c|d` syntax, where `+` means AND and `|` means OR, and a `^` group must appear among the first two content words;
- `steps`: each has `skill`, `phase`, `why`, and an optional `when` for conditional steps;
- optional `suppresses`, `exclusive` and `subject` fields.

Add a `README.md` next to the workflow file.

The validator flags trigger words that normalization would never match, such as stopwords. Add routing tests for both a request that should match and one that should not.

## Adding a third-party source

1. Clone the project read-only into a scratch directory outside this repo. Do **not** run its install scripts or hooks.
2. Inspect it. Look at the license, where its skills live, and what it executes: hooks, scripts, network calls, daemons.
3. Add an entry to [catalog/sources.json](catalog/sources.json):
   - `status: "verified"`;
   - the full 40-character `commit`;
   - `inspected_at`, `license` and `skill_roots`;
   - the `install` commands copied exactly from its README;
   - `compatibility_claimed` (claims only; we do not verify them);
   - `dependencies` and `risks`.
4. Index it:
   ```bash
   node bin/skillsvilla.mjs index-upstream <source-id> /path/to/clone
   ```
   This writes `catalog/upstream/<source-id>.json` with names and one-line descriptions only. If the project's license or content makes even short descriptions inappropriate, set `"index_descriptions": false`.
5. Never vendor third-party skill files into this repository.

Do not hardcode a source into the planner. The planner learns about sources only from the catalog files.

## Tests

- `tests/routing`: end-to-end routing scenarios, driven by `cases.json`.
- `tests/skill-validation`: checks the real skills and the deliberately broken fixtures.
- `tests/composition`: covers staging, parallelism, handoffs, conflicts and gaps, using synthetic catalogs.
- `tests/integration`: covers the CLI, installer, scaffolding, plugin manifests and `verify-report`. It uses temp directories and `SKILLSVILLA_SCAN_HOME`, so it never touches your real agent folders.
- [tests/integration/MANUAL.md](tests/integration/MANUAL.md): manual results with real agents. Add yours.

## Commits and pull requests

Keep each change focused. Say what you tested. If you are claiming compatibility with an agent, include the manual test record.
