# Manual compatibility testing

Automated tests (`npm test`) cover the routing, validation, composition, installer and CLI behaviour. They cannot prove that a real agent discovers and follows the skills. This file records the manual tests with real agents. Only the agents listed here as passed are claimed as verified.

## Claude Code: passed (2026-12-14)

- **Environment:** Claude Code 2.1.346 (native binary bundled with the VS Code extension), Windows 11, Node 26.
- **Setup:** a fresh, empty project directory. SkillsVilla was installed with:
  `node bin/skillsvilla.mjs install --agent claude-code --scope project --project <dir>`
- **Run:** headless, using `claude -p "<prompt>" --allowedTools "Bash(node:*) Read Skill Glob" --max-turns 15`. The prompt asked for a dashboard UI design and told the agent to stop after planning and reading.
- **Observed:**
  1. Claude discovered `skillsvilla-orchestrator` among the project skills and activated it through the Skill tool.
  2. It resolved the SkillsVilla home through the `.skillsvilla-home` marker.
  3. It ran `node <home>/bin/skillsvilla.mjs plan "..."` and got the `ui-design` workflow: ui-ux-design, then design-system and accessibility.
  4. It read all three selected SKILL.md files from the clone before answering, then stopped as instructed.
- **Plugin manifest:** `claude plugin validate .` → "✔ Validation passed". The only warning was the optional one for a missing icon. Installing through `/plugin marketplace add` was **not** tested.

## Codex: not tested

No Codex CLI was available. The install paths are covered by automated tests. Whether Codex activates the skills is unverified.

## Cursor: not tested

Cursor was not available. The install paths are covered by automated tests. Whether Cursor activates the skills is unverified.

## How to add a result

1. Run the steps above with your agent.
2. Record the version, OS, exact commands and what was observed.
3. Open a pull request that adds a section here.

Reports of failures are just as useful as reports of passes.
