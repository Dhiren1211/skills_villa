# Claude Code

**Status: verified.** Tested manually with Claude Code 2.1.346 on Windows on 2026-12-14. The test is recorded in [tests/integration/MANUAL.md](../../tests/integration/MANUAL.md).

Claude Code loads skills from `~/.claude/skills/` (user scope), from `.claude/skills/` (project scope) and from plugins.

## Option A: the installer (tested)

```bash
git clone https://github.com/Dhiren1211/Skills_Villa.git
cd Skills_Villa
node bin/skillsvilla.mjs install --agent claude-code --dry-run   # preview
node bin/skillsvilla.mjs install --agent claude-code             # user scope: ~/.claude/skills
```

To install into a single project instead:

```bash
node bin/skillsvilla.mjs install --agent claude-code --scope project --project /path/to/your/project
```

This copies `skillsvilla-orchestrator` and `skillsvilla-skill-generator`. Each copy gets a `.skillsvilla-home` marker that points back to the clone. The orchestrator follows that marker to run the CLI and to read the 28 domain skills.

Keep the clone where it is. If you move it, run `install` again from the new location.

Add `--skills all` to also copy every domain skill into the agent folder. This is usually unnecessary: the orchestrator reads them from the clone.

Installed copies stay where they are when the clone is updated. After a `git pull`, run `install` again to refresh them. The installer only replaces folders that carry its marker. It never overwrites a skill you or another tool installed under the same name: such a folder is reported as `skip-foreign`, and the command exits with code 2.

Remove with:

```bash
node bin/skillsvilla.mjs uninstall --agent claude-code
```

This deletes only marked SkillsVilla folders.

The orchestrator runs `node <clone>/bin/skillsvilla.mjs ...`. Claude Code may ask permission the first time. To allow it in advance, add `Bash(node:*)` to the allowed tools in your settings.

## Option B: plugin marketplace (manifest validated, install not yet tested)

The repository ships `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`. Running `claude plugin validate .` passes. The commands below follow Claude Code's documented plugin flow, but installing this plugin through them has **not** been tested yet:

```
/plugin marketplace add Dhiren1211/Skills_Villa
/plugin install skillsvilla@skillsvilla
```

The plugin exposes the two core skills. The orchestrator finds its home through its plugin path (`../../bin/skillsvilla.mjs`), so no marker is needed.

## Check it works

```bash
node bin/skillsvilla.mjs status
```

`status` lists the skills Claude Code can see. Then ask Claude something like "Plan and build a landing page for my app". The orchestrator should activate, run `skillsvilla plan`, and read the selected SKILL.md files before it starts work.
