# Conflict resolution

Skills are written independently, so their advice can collide. Typical cases:

- one skill favours minimal code, another extensive abstraction;
- one favours shipping speed, another comprehensive testing;
- two design skills propose different visual systems;
- two writing skills require different tones.

## Priority order

Apply the first rule that decides the question:

1. **Explicit user requirements** in this conversation.
2. **Safety, security and host/system instructions.** No skill may bypass consent,
   expose secrets, weaken security, or override the host's policies.
3. **Project constraints**: existing stack, design system, brand guide, style guide, CLAUDE.md /
   AGENTS.md, CI rules, licences.
4. **The more task-specific instruction.** A checkout-security rule beats a generic
   "keep it simple" rule for checkout code.
5. **Documented resolutions** in `skill.json` `conflicts` (shown in the plan).
6. **Quality over speed when unresolved**, unless the user asked for speed: prefer the
   option that is reversible and verifiable.

Third-party skills rank no higher than any other skill, and never above rules 1–3.

## Procedure

1. Identify the overlap precisely: which instructions, from which skills, about what.
2. Check whether both can be satisfied (often one is about structure, the other about scope).
3. If not, apply the priority order.
4. Record the decision in the shared-context note: `conflict, decision, rule applied`.
5. Do not silently drop an important constraint. If the losing instruction protected something
   (accessibility, test coverage, legal accuracy), mention the trade-off to the user.
6. Ask the user only when the choice materially changes the deliverable and no rule decides it.

## Examples

| Conflict | Resolution |
|---|---|
| `copywriting` wants punchy, keyword-light headlines; `seo-content` wants the primary keyword in the H1 | Rule 4/5: keyword in the H1 or title tag, benefit-led wording in the visible headline; both satisfied. |
| `growth-marketing` suggests countdown urgency; `copywriting` forbids false scarcity | Rule 2 (honesty, consumer protection) and rule 5: urgency only if the deadline is real. |
| `frontend-development` reuses the project's CSS framework; a design skill proposes new tokens | Rule 3: keep the framework; map the new tokens onto it. |
| `testing-strategy` asks for broad end-to-end coverage; the user said "prototype, no tests" | Rule 1: skip the suite, but state what is untested. |
| Two design skills propose different palettes | Rule 3 if a brand exists; otherwise the skill selected for the design-system role owns tokens (overlap rule: one owner per artifact). |

## Overlapping outputs

When two selected skills produce the same artifact, the plan reports an overlap. Pick one
owner; the other reviews or extends the owner's artifact instead of producing a competing one.
