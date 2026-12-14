# Validation

Validate before delivering. The goal is evidence, not reassurance.

## 1. Deliverables exist

List the deliverables you wrote down in step 2 of the orchestrator. For each, point at the
file, section or message that contains it. Anything missing is either produced now or listed
under Limitations.

## 2. Technical correctness (where checkable)

| Deliverable | Checks |
|---|---|
| Code | It builds or parses; tests run; the main path was exercised; linters/type checks pass if the project uses them. |
| Web pages | Renders without console errors; responsive at ~375px and ~1280px; keyboard reachable; links work. |
| Data, schemas, APIs | Example requests/queries run; migrations apply on an empty database; contracts validate. |
| Research / reports | Each claim traces to a cited source; dates and figures re-checked against the source. |
| Copy / content | Requested tone, length and audience; no invented facts, quotes or statistics. |

Run the checks you can. Say which you could not run and why.

## 3. Skill compliance

For each skill used, run `skillsvilla checklist <id>` (or read its Quality Checklist section)
and mark every item: met, not met (fix it), or not applicable (say why).

## 4. Requirements re-read

Re-read the user's original message. Check every explicit requirement and constraint against
the result. This catches drift introduced by skills.

## 5. Fix and re-check

Fix failures, then re-run the checks that failed. Do not mark an item met on the basis of a
change you did not verify.

## Report template

```
Skills used: ...
Considered, not used: ...
Unavailable: ...
Validation:
  - deliverables: all present | missing: ...
  - checks run: build OK, 14 tests passed, Lighthouse a11y 98
  - checklists: ui-ux-design 9/9, accessibility 7/8 (contrast on disabled buttons not fixed: by design per brand guide)
Limitations: ...
```
