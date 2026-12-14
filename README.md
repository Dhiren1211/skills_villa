# SkillsVilla

SkillsVilla is an orchestration layer for agent skills. An agent can get a request like "build me a SaaS landing page" or "research the latest RAG evaluation methods". SkillsVilla then decides:

- whether skills are needed at all;
- which skills to use and in what order;
- what each skill passes to the next;
- where skills conflict;
- what is missing.

It never pretends that a skill it does not have was used.

It ships as:

- **Two core skills:**
  - `skillsvilla-orchestrator` routes, plans, executes, validates and reports.
  - `skillsvilla-skill-generator` creates a new, specialized skill when there is a gap.
- **28 domain skills** across design, development, security, SEO, research, marketing and AI agents.
- **7 multi-skill workflows**, including website, full-stack app, AI agent, research and product launch.
- **A registry of 31 third-party skill sources:** 30 projects plus one successor repository. Each was inspected at a pinned commit, with its license, risks and install method recorded. 835 of their skills are indexed so they can be suggested, never installed automatically.
- **A zero-dependency Node CLI** (`bin/skillsvilla.mjs`). It does the deterministic work: search, planning, read-only scanning for installed skills, validation and report checking. This leaves less of that work to the model.

> **Compatibility.** **Claude Code** was tested manually with a real agent run (see [tests/integration/MANUAL.md](tests/integration/MANUAL.md)). **Codex** and **Cursor** are documented and their install paths are covered by automated tests, but activation by those agents has **not** been tested yet.

---

## 1. Why it exists

Skill collections keep growing. An agent with hundreds of skills either loads too many, which wastes context, or picks one by name and skips the rest. It may also claim a skill it never read. SkillsVilla handles this in three ways:

- **Progressive discovery.** Metadata comes first. A full SKILL.md is read only for the skills that are selected.
- **Explicit plans.** A plan lists stages, data handoffs and conflicts.
- **Honest reporting.** Missing expertise is reported as missing, and `verify-report` checks the agent's report against what actually exists.

## 2. Requirements

- Node.js **18.17 or newer**. No npm install is needed: there are no dependencies.
- Git, to clone the repository.
- An agent that supports Agent Skills (`SKILL.md` folders). Without one, use the [generic fallback](integrations/generic/README.md).

## 3. Install

Every command below was run while preparing this release.

```bash
git clone https://github.com/Dhiren1211/Skills_Villa.git
cd Skills_Villa
npm test                                                    # optional: run the test suite
node bin/skillsvilla.mjs install --agent claude-code --dry-run   # preview what will be copied
node bin/skillsvilla.mjs install --agent claude-code            # install for your user
```

| Agent | Command | Installs to | Status |
|---|---|---|---|
| Claude Code | `node bin/skillsvilla.mjs install --agent claude-code` | `~/.claude/skills` | Verified with a real agent |
| Claude Code (one project) | `node bin/skillsvilla.mjs install --agent claude-code --scope project --project <dir>` | `<dir>/.claude/skills` | Verified with a real agent |
| Codex | `node bin/skillsvilla.mjs install --agent codex` | `~/.agents/skills` | Install path tested; activation untested |
| Cursor | `node bin/skillsvilla.mjs install --agent cursor --scope project --project <dir>` | `<dir>/.cursor/skills` | Install path tested; activation untested |
| Other `.agents/skills` agents | `node bin/skillsvilla.mjs install --agent agents` | `~/.agents/skills` | Install path tested |

Each agent has its own guide: [Claude Code](integrations/claude-code/README.md), [Codex](integrations/codex/README.md), [Cursor](integrations/cursor/README.md), [any other agent](integrations/generic/README.md).

What the installer does and does not do:

- It copies **only SkillsVilla's own skills**. By default these are the two core skills; `--skills all` copies everything.
- Each copy gets a `.skillsvilla-home` marker that points back to your clone. The orchestrator follows it to run the CLI and read the domain skills, so **keep the clone in place**.
- It never downloads anything and never installs third-party skills.
- It never overwrites a skill folder it did not create. Such folders are reported as `skip-foreign` and the command exits with code 2.
- `uninstall --agent <agent>` removes only folders that carry its marker.

A Claude Code plugin manifest is included as well: `.claude-plugin/`, which passes `claude plugin validate`. Installing through `/plugin marketplace add Dhiren1211/Skills_Villa` has not been tested yet. See the [Claude Code guide](integrations/claude-code/README.md).

## 4. How it works

```
request
  │
  ├─ direct question? ──────────────► answer directly (no skills)
  │
  ├─ workflow triggers (data, not code) ─► e.g. website-development
  ├─ BM25 search over skill metadata ─────► extra relevant skills
  ├─ depends_on ──────────────────────────► required skills added
  │
  ├─ stages from input→output handoffs (parallel where independent)
  ├─ conflicts: declared + overlapping outputs
  ├─ coverage check ──► gaps ──► installed-but-uncatalogued skills,
  │                              external candidates (never auto-installed),
  │                              or the skill generator
  ▼
plan → agent reads each SKILL.md → executes stages → validates against checklists → report
```

Plan modes:

- `direct`: no skills are needed.
- `single`: one skill covers the request.
- `composed`: several skills or a workflow.
- `partial`: some expertise is missing.
- `missing`: the catalog does not cover the request.

Routing is driven by data. Workflows live in `workflows/*/workflow.json`. Skill metadata lives in each skill's `skill.json`. Third-party projects are never hardcoded into the router.

There are five discovery levels for token efficiency, from cheapest to most expensive:

1. Catalog metadata, via `search` and `plan`.
2. One skill's metadata, via `show`.
3. The full `SKILL.md`, via `show --body` or reading the file.
4. That skill's `references/`.
5. Its scripts and assets.

See [core/skillsvilla-orchestrator/references/routing-rules.md](core/skillsvilla-orchestrator/references/routing-rules.md).

## 5. Using it

Once the skills are installed, ask your agent for real work. The orchestrator activates on multi-step requests. You can also use the CLI directly:

```bash
node bin/skillsvilla.mjs plan "Build a SaaS landing page with strong copy and good SEO"
node bin/skillsvilla.mjs search "keyword research" --external
node bin/skillsvilla.mjs show accessibility --body
node bin/skillsvilla.mjs checklist on-page-seo
node bin/skillsvilla.mjs status              # what is actually installed, per agent (read-only)
node bin/skillsvilla.mjs verify-report report.md --query "<original request>"
node bin/skillsvilla.mjs help
```

Add `--json` to any command for machine-readable output. Real outputs are in [examples/](examples/README.md).

Abridged output of `plan "Build a SaaS landing page with strong copy and good SEO"`:

```
Mode: composed
Workflows: website-development
Execution order:
  1. ui-ux-design, copywriting   (independent: may run in parallel if the host supports it)
  2. frontend-development
  3. accessibility, technical-seo, on-page-seo, testing-strategy   (independent: ...)
Handoffs:
  - ui-ux-design -> frontend-development: ux-spec
  - copywriting -> frontend-development: copy
  ...
```

## 6. Bundled skills

| Category | Skills |
|---|---|
| orchestration | skillsvilla-orchestrator, skillsvilla-skill-generator |
| design | ui-ux-design, design-system, accessibility |
| development | product-planning, frontend-development, backend-development, api-design, database-design, testing-strategy |
| security | security-review |
| seo | technical-seo, keyword-research, on-page-seo, seo-content |
| research | research-planning, web-discovery, source-verification, research-synthesis |
| marketing | audience-research, marketing-strategy, copywriting, growth-marketing |
| ai-agents | agent-architecture, tool-calling, agent-memory, mcp-server-development, agent-evaluation, rag-implementation |

Every skill follows the [Agent Skills specification](https://agentskills.io/specification). Every SKILL.md has the same 12 sections:

1. Purpose
2. When to Use
3. When Not to Use
4. Required Inputs
5. Expected Outputs
6. Dependencies
7. Compatible Skills
8. Conflicts
9. Execution Steps
10. Quality Checklist
11. Examples
12. References

Routing metadata lives in a sidecar `skill.json`, so the frontmatter stays portable across agents. Both formats are described in [templates/README.md](templates/README.md).

## 7. Workflows

| Workflow | Typical request |
|---|---|
| [website-development](workflows/website-development/README.md) | "Build a landing page for…" |
| [full-stack-application](workflows/full-stack-application/README.md) | "Build a SaaS app with auth and billing" |
| [ui-design](workflows/ui-design/README.md) | "Design a dashboard" |
| [seo-audit](workflows/seo-audit/README.md) | "Audit our site's SEO" |
| [ai-agent-development](workflows/ai-agent-development/README.md) | "Build an agent that uses tools and memory" |
| [research](workflows/research/README.md) | "Research the latest developments in…" |
| [product-launch](workflows/product-launch/README.md) | "Plan the launch of our product" |

## 8. Third-party skill registry

[catalog/sources.json](catalog/sources.json) records each of the 30 requested projects. Every one was shallow-cloned and inspected, and the entry records:

- repository and pinned commit;
- license;
- where its skills live;
- the install commands its README documents;
- the agents it claims to support;
- dependencies;
- **risks**, for example shell hooks, network calls, background daemons, or a copyleft license (OpenMontage is AGPL-3.0).

One project (`gsd`) has moved, and its successor (`gsd-core`) is recorded alongside it.

The indexed skill names and one-line descriptions are in [catalog/upstream/](catalog/upstream). SkillsVilla copies **no third-party skill content**.

External skills are only ever *suggested*: the plan shows the name, license and repository, and "requires user authorization to install". Before installing one, read its entry and its source. See [SECURITY.md](SECURITY.md).

## 9. Repository layout

```
bin/skillsvilla.mjs        CLI entry point
lib/                       planner, search (BM25), catalog, agents scan, installer, validator, report checker
core/                      skillsvilla-orchestrator (+ references/)
generators/                skillsvilla-skill-generator (+ references/)
skills/<category>/<name>/  28 domain skills (SKILL.md + skill.json)
workflows/<id>/            workflow.json + README.md
catalog/                   skills.json (generated), categories.json, sources.json, upstream/*.json
templates/                 SKILL.md, skill.json, metadata standard
integrations/              per-agent setup guides
scripts/                   validate-skills, build-catalog, check-duplicates, check-external-links
tests/                     routing, skill-validation, composition, integration (+ MANUAL.md)
examples/                  real CLI outputs
.claude-plugin/            Claude Code plugin + marketplace manifests
```

## 10. Testing

```bash
npm test                 # node --test tests/
npm run check            # catalog freshness + validate + duplicate check + tests
node scripts/check-external-links.mjs   # network: checks reference URLs in skills and docs
```

**Automated tests (`npm test`)** cover:

- routing scenarios A–H and regression cases;
- the spec rules and 12-section format for every skill;
- composition: staging, parallelism, handoffs, conflicts, gaps;
- the CLI, installer behaviour per agent, plugin manifests and `verify-report`.

**Manual compatibility tests** with real agents are recorded separately in [tests/integration/MANUAL.md](tests/integration/MANUAL.md).

## 11. Limitations

- The planner is heuristic: keyword triggers plus BM25 over metadata. It can miss a skill described in different words, or include a borderline one. Plans are a starting point for the agent's judgement, not a replacement for it.
- `status` can only see skills that exist as folders on disk. Skills the host provides without a local folder are invisible to it.
- Codex and Cursor activation is untested, and so is installing through the Claude Code plugin marketplace.
- The third-party registry is a snapshot from 2026-12-14. Upstream repositories change: re-run `index-upstream` (see [CONTRIBUTING.md](CONTRIBUTING.md)) before relying on an entry.
- `verify-report` catches impossible claims, such as nonexistent or uninstalled skills. It cannot prove that an agent followed a skill it read.

## 12. Contributing, security and license

- To add skills, workflows or sources, see [CONTRIBUTING.md](CONTRIBUTING.md).
- For the trust model and vulnerability reporting, see [SECURITY.md](SECURITY.md).
- Version history is in [CHANGELOG.md](CHANGELOG.md).
- SkillsVilla's own code and skills are under the [MIT License](LICENSE). Third-party projects listed in the registry keep their own licenses and are not distributed here.
