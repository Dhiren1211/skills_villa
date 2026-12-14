# Skill templates and the SkillsVilla metadata standard

Every SkillsVilla-native skill is a folder with two files:

```
skills/<category>/<skill-name>/
├── SKILL.md      # Agent Skills format: frontmatter + instructions (portable)
├── skill.json    # SkillsVilla routing metadata (sidecar, ignored by agents)
└── references/   # optional: detail loaded only when needed
```

Create one with `node bin/skillsvilla.mjs new <skill-name> --category <category>`, which copies
[SKILL.md](SKILL.md) and [skill.json](skill.json) from this folder. The copies contain
`{{placeholders}}` and `TODO(skillsvilla)` markers that **fail validation** until replaced.

## Why two files

`SKILL.md` follows the [Agent Skills specification](https://agentskills.io/specification) so the
folder works unchanged in Claude Code, Codex, Cursor and other hosts. The specification's
frontmatter allows only string values in `metadata`, while routing needs lists (triggers,
inputs, outputs, dependencies). Keeping those in `skill.json` keeps `SKILL.md` portable and
gives the router structured data. Agents never need to read `skill.json`.

## SKILL.md frontmatter

| Field | Required | Rule |
|---|---|---|
| `name` | yes | 1–64 chars, `a-z`, `0-9`, single hyphens, no leading/trailing hyphen, equals the folder name |
| `description` | yes | 1–1024 chars; says what the skill does **and when to use it**, with the words users type |
| `license` | recommended | `MIT` for SkillsVilla-native skills |
| `compatibility` | optional | ≤ 500 chars; only for real environment requirements |

The body must contain the twelve numbered sections of the template (Purpose … References), the
Quality Checklist must use `- [ ]` items, and the file must stay under 500 lines.

## skill.json fields

| Field | Type | Meaning |
|---|---|---|
| `name` | string | Same as frontmatter `name` |
| `title` | string | Human-readable title |
| `version` | semver | Bump on behavioural changes |
| `category` | string | An id from [catalog/categories.json](../catalog/categories.json); must match the folder |
| `phase` | string | `planning`, `research`, `strategy`, `design`, `development`, `content`, `optimization`, `validation` or `orchestration` |
| `source` | string | `skillsvilla` (hand-written) or `generated` (made by the skill generator) |
| `tags` | string[] | Domain keywords (searched) |
| `triggers` | string[] | Phrases users type; multi-word triggers get a phrase-match bonus |
| `capabilities` | string[] | Concrete things the skill can do (searched) |
| `depends_on` | string[] | Skills that **must** run first; the planner adds them automatically |
| `recommends` | string[] | Useful companions; never auto-selected |
| `conflicts` | object[] | `{ "skill", "topic", "resolution" }` known tensions with another skill |
| `tools_required` | string[] | Host capabilities needed (e.g. `web-search`, `browser`, `shell`) |
| `inputs` | string[] | Artifact names consumed; suffix `?` marks an optional input |
| `outputs` | string[] | Artifact names produced; other skills' inputs connect to these |
| `parallel_safe` | boolean | `false` if the skill must never run concurrently with others |

Artifact names are kebab-case and shared across skills: when skill B lists `ux-spec` as an
input and skill A lists it as an output, the planner orders A before B and records a handoff.
A required input that no selected skill produces is reported as something to collect from the
user or the existing project.

### Installation status is never stored

The catalog records **availability** (`bundled`, or `external` for third-party skills).
Whether a skill is **installed** is computed at run time by scanning agent skill folders
(`skillsvilla status`), because a catalog entry is not proof of installation.
