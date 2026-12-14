# Example: a request the catalog does not cover

```bash
node bin/skillsvilla.mjs plan "Build a WebGPU shader pipeline for particle effects"
```

Full output: [plan.txt](plan.txt).

- **Mode is `missing` and coverage is 0%.** None of the bundled skills covers WebGPU or shaders, so the planner does not stretch a loosely related skill to fit.
- **External candidates are listed, not installed.** The candidates come from the indexed third-party registry in [catalog/upstream](../../catalog/upstream). Each one shows its license and source repository, and is marked "requires user authorization to install". SkillsVilla never downloads or installs them.
- **Next steps:**
  - Say plainly that no skill covers the request.
  - Offer the `skillsvilla-skill-generator` skill to create a specialized skill.
  - Or proceed with general knowledge, labelled as such.

Before you install any candidate, review its source. The `risks` field for each source in [catalog/sources.json](../../catalog/sources.json) is the place to start.
