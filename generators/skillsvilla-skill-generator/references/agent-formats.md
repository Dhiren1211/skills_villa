# Output formats per agent

All three primary targets read the same Agent Skills folder (`<name>/SKILL.md` with `name` and
`description` frontmatter), so one generated skill serves them all. Only the install location
differs. `skillsvilla install --agent <agent> --scope user|project --skills <name>` copies it.

| Agent | User location | Project location | Source |
|---|---|---|---|
| Claude Code | `~/.claude/skills/<name>/` | `.claude/skills/<name>/` | https://code.claude.com/docs/en/skills |
| Codex | `~/.agents/skills/<name>/` | `.agents/skills/<name>/` | https://developers.openai.com/codex/skills |
| Cursor | `~/.cursor/skills/<name>/` | `.cursor/skills/<name>/` | https://cursor.com/docs/skills |
| Other Agent Skills hosts | `~/.agents/skills/<name>/` | `.agents/skills/<name>/` | https://agentskills.io/specification |

`skill.json` is ignored by agents; it only matters inside a SkillsVilla catalog.

## Agents without skill support

Some agents only read always-on instruction files. A full skill there wastes context on every
request, so generate a **pointer** instead of pasting the skill:

```
## Skills
Before tasks involving <domain>, read <absolute path>/SKILL.md and follow it.
```

Place it in the agent's instruction file (`AGENTS.md`, `CLAUDE.md`, `.cursor/rules/*.mdc`,
`.github/copilot-instructions.md`). If the agent cannot read files at all, the user pastes the
SKILL.md body into the conversation when the task arises.

## Frontmatter portability

Stick to `name`, `description`, `license`, and (only if needed) `compatibility`. Host-specific
fields (for example Claude Code's `allowed-tools` or invocation controls) are ignored or
interpreted differently by other hosts; add them only when targeting that host alone.
