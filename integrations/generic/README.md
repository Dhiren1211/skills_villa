# Any other agent (fallback)

Some agents have no native skills support. For those, point the agent at the CLI from whatever file it reads for instructions: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, or a rules file. Replace `/path/to/Skills_Villa` with the path to your clone.

```markdown
## Skills (SkillsVilla)

Before multi-step work, run:
  node /path/to/Skills_Villa/bin/skillsvilla.mjs plan "<the user's request>"

- If the mode is "direct", answer without skills.
- Otherwise, read the full SKILL.md at every "read:" path before acting, and execute the stages in order.
- Never claim a skill you did not read. Report external or missing skills as unavailable.
- Never install third-party skills without asking.
- Finish with: Skills used / Considered, not used / Unavailable / Validation / Limitations.
```

This works with any agent that can run a shell command and read files. Skills are not auto-activated: the instruction file triggers them. The planner and the skills behave the same way under any agent.

`node bin/skillsvilla.mjs status` also scans the Gemini CLI (`~/.gemini/skills`) and OpenCode skill folders. It does this read-only, so that skills already installed there are recognised. SkillsVilla does not install into those agents.
