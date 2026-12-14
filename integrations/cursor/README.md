# Cursor

**Status: documented, not tested.** Cursor was not available when this release was made. The location below comes from published Cursor setup guides, for example `docs/cursor-setup.md` in the indexed `addyosmani/agent-skills` source. Please report your results in an issue.

Cursor reads skills from `.cursor/skills/` in a project and from `~/.cursor/skills/` for your user.

```bash
git clone https://github.com/Dhiren1211/Skills_Villa.git
cd Skills_Villa
node bin/skillsvilla.mjs install --agent cursor --dry-run
node bin/skillsvilla.mjs install --agent cursor --scope project --project /path/to/project   # <project>/.cursor/skills
node bin/skillsvilla.mjs install --agent cursor                                             # ~/.cursor/skills
```

The automated tests verify that the files are copied to these paths. Activation inside Cursor has not been verified.

Uninstall with `node bin/skillsvilla.mjs uninstall --agent cursor`.

If skills do not activate in your Cursor version, use the rules fallback in [generic](../generic/README.md).
