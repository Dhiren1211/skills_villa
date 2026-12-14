# Generation process in detail

## Purpose statement worksheet

```
Skill name:         webgpu-shader-pipeline
When asked to:      build or debug GPU compute/render pipelines with WebGPU
The agent produces: working pipeline code + WGSL shaders + a validation run
That meets:         zero validation errors, correct buffer alignment, documented bindings
Not covered:        3D engines (three.js/Babylon), native Vulkan/Metal
Neighbours:         frontend-development (page integration), testing-strategy
```

## Duplicate decision table

| Search result | Action |
|---|---|
| Bundled/installed skill covers ≥ 80% of the purpose | Do not generate. Recommend it; offer to extend it. |
| Bundled skill covers part | Generate only the missing part as a separate skill, or extend the existing one if its owner agrees. |
| External skill covers it | Present it (licence, risks, install command). Generate only if the user prefers a native skill; write it from primary sources, never from the external skill's text. |
| Nothing relevant | Generate. |

## Research protocol

1. Identify primary sources: specification, official docs, standards body, vendor reference.
2. Extract the decisions an expert makes and the failure modes they guard against.
3. Note version-sensitive facts with the version and date checked.
4. Put long tables (limits, error codes, option matrices) in `references/` and link them.
5. List every source in section 12. Mark unverified points for the user.

## Writing instructions that execute well

- Start each step with a verb and end with its output: "Create the bind group layout
  (`layout.ts`) with one storage buffer at binding 0."
- State decision criteria inline: "Use a storage buffer when the shader writes; uniform when
  read-only and ≤ 64 KiB."
- Put verification inside the steps, not only at the end.
- Name the tools: "run `npm test`", "open the browser console".

## Routing test protocol

```
node bin/skillsvilla.mjs plan "<example 1>"   # must select the skill
node bin/skillsvilla.mjs plan "<example 2>"   # must select the skill
node bin/skillsvilla.mjs plan "<near miss>"   # must NOT select the skill
```

If a positive case fails: add the user's words to `triggers`, sharpen the description.
If a negative case fails: remove overly broad tags, and add the neighbour to "When Not to Use".
In the SkillsVilla repo, append the cases to `tests/routing/cases.json` and run `npm test`.

## Execution test protocol

1. Take a realistic example request.
2. Follow the skill literally, as if you had never seen the domain.
3. Note every point where you needed knowledge the skill did not give.
4. Run the Quality Checklist on the result.
5. Patch the skill for each gap; repeat once. Report both runs briefly.
