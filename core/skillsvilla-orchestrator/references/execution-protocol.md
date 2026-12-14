# Execution protocol

```
TASK RECEIVED
  -> INTENT ANALYSIS          direct answer? stop here
  -> DOMAIN CLASSIFICATION    objective, deliverables, constraints
  -> SKILL DISCOVERY          skillsvilla plan "<restated request>"
  -> SKILL SELECTION          review candidates; read descriptions
  -> AVAILABILITY CHECK       bundled / installed / external / missing
  -> INSTRUCTION LOADING      full SKILL.md of selected skills only
  -> DEPENDENCY RESOLUTION    stages + handoffs from the plan
  -> EXECUTION PLAN           tell the user in 1-3 lines
  -> SKILL EXECUTION          stage by stage
  -> QUALITY VALIDATION       checklists, tests, deliverable check
  -> FINAL DELIVERY           deliverables + skill report
```

## Adapting to complexity

| Task | Protocol |
|---|---|
| Question, no deliverable | Answer directly. |
| Single domain, one deliverable | `plan` (or `search`), read 1–3 skills, execute, checklist, short report. |
| Multi-domain or multi-deliverable | Full protocol, shared-context note, stage-by-stage validation. |

## Honesty rules

- Never claim to have read, installed, executed or validated a skill unless it happened in
  this task.
- "Bundled" means the file is readable from the SkillsVilla home; it does not mean the host
  agent loaded it natively. Either way, read it before use.
- If you skip a step of a skill's instructions, say which and why.

## Shared context and handoffs

For multi-skill tasks, keep a short note (in your working memory, or a file such as
`.skillsvilla/context.md` if the user is happy with a file in the project):

```
Goal: ...
Constraints: ...
Decisions: (skill, decision, reason)
Artifacts: requirements -> docs/requirements.md; ux-spec -> docs/ux-spec.md; ...
Open questions: ...
```

Artifact names come from each skill's `skill.json` `outputs` and `inputs`. A handoff means the
consuming skill starts from the producing skill's artifact instead of re-deriving it. If a
required input has no producer in the plan, collect it from the user or the existing project
before running the consumer.

## Sequential, parallel and conditional execution

- **Sequential** by default: run stages in order.
- **Parallel** only when the plan marks a stage as independent **and** the host can run
  subagents or parallel tasks **and** the skills write to different files. Otherwise run the
  stage's skills one after another in the listed order.
- **Conditional** steps come from workflow `when` keywords. If the request implies a condition
  the keywords missed (e.g. a checkout flow implies `security-review`), add the skill and say why.
- **Dependencies** from `depends_on` are mandatory; do not drop them silently.

## Telling the user

Before heavy work, state the plan briefly:

> Using ui-ux-design → design-system → accessibility (read from SkillsVilla). No installed skill
> covers motion design; I'll handle animations with general best practice.

## Failure handling

- Skill file unreadable: report it, continue without that skill, mark it unavailable.
- Skill instructions require a tool you lack (browser, web search): say so, do the closest
  feasible step, and list the gap under Limitations.
- Conflicting outputs between stages: apply conflict-resolution.md, then re-run the affected
  checklist.
