# Research report

Investigate a topic and deliver a verified, cited synthesis. The subject of the research is a topic, not a build request, so this workflow is exclusive.

## Triggers

Matched by `skillsvilla plan` (see [routing rules](../../core/skillsvilla-orchestrator/references/routing-rules.md)):

- `^research|investigate|deep dive|study|survey`
- `latest|recent + developments|trends|news|advances`
- `research report|literature review|landscape analysis`

The words naming the research topic are its **subject**, not skill triggers, so they are excluded from coverage and gap detection.

This workflow is **exclusive**: when it matches, other workflows and free-search matches are not selected.

## Phases

### Planning

| Skill | Included | Why |
|---|---|---|
| [research-planning](../../skills/research/research-planning/SKILL.md) | always | Turn the topic into answerable questions, scope and dates. |

### Discovery

| Skill | Included | Why |
|---|---|---|
| [web-discovery](../../skills/research/web-discovery/SKILL.md) | always | Find primary and recent sources. |

### Verification

| Skill | Included | Why |
|---|---|---|
| [source-verification](../../skills/research/source-verification/SKILL.md) | always | Trace and corroborate key claims. |

### Synthesis

| Skill | Included | Why |
|---|---|---|
| [research-synthesis](../../skills/research/research-synthesis/SKILL.md) | always | Write the cited report with confidence levels. |

## Execution

Phases run in order. Within a phase, skills are ordered by their input/output handoffs; skills with no dependency on each other may run in parallel if the host supports it. Try it:

```bash
node bin/skillsvilla.mjs plan "<your request>"
```
