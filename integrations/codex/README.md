# OpenAI Codex

**Status: documented, not tested.** No Codex CLI was available when this release was made. The location below comes from Codex's skills documentation. Please report your results in an issue.

Codex reads skills from `~/.agents/skills/` (user scope) and from `.agents/skills/` inside a repository. It does **not** read them from `~/.codex/skills`.

```bash
git clone https://github.com/Dhiren1211/Skills_Villa.git
cd Skills_Villa
node bin/skillsvilla.mjs install --agent codex --dry-run
node bin/skillsvilla.mjs install --agent codex                                     # ~/.agents/skills
node bin/skillsvilla.mjs install --agent codex --scope project --project /path/to/repo   # <repo>/.agents/skills
```

The installer side has been tested: the files land in the paths above, and the automated integration tests check this. Whether Codex then activates the orchestrator has not been tested.

`--agent agents` installs to the same `.agents/skills` location. Use it for other agents that follow that convention.

Uninstall with `node bin/skillsvilla.mjs uninstall --agent codex`.

If skills do not activate, use the AGENTS.md fallback in [generic](../generic/README.md).
