---
name: ui-ux-design
description: Designs user interfaces and experiences — flows, information architecture, layouts, screen states and interactions — and produces a UX spec developers can build from. Use when asked to design or redesign a dashboard, app screen, landing page, onboarding flow or any interface, or to improve usability. Not for building the code (frontend-development) or defining design tokens (design-system).
license: MIT
---

# UI/UX Design

## 1. Purpose

Turn user goals and product requirements into an interface that is easy to understand, fast to
use and buildable. The output is a UX spec: flows, screen inventory, layouts, states and
interaction rules precise enough that a developer does not have to guess.

## 2. When to Use

- "Design a premium SaaS dashboard", "redesign our settings page", "wireframe the onboarding".
- A feature needs screens and flows before implementation.
- Users report confusion, drop-off or slow task completion in an existing interface.

## 3. When Not to Use

- Defining colours, type scales and component tokens: use `design-system`.
- Implementing the interface in code: use `frontend-development`.
- Auditing WCAG conformance in detail: use `accessibility` (this skill still designs accessibly).
- Brand identity, logos or illustration work.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Primary users and their top tasks | yes | user / `requirements` | If missing, state assumed users and tasks explicitly. |
| Platform and viewport targets | yes | user / project | Default: responsive web, 375px to 1440px. |
| Existing product, brand or design system | no | project | Reuse it; do not redesign what is not in scope. |
| Data the interface shows | for dashboards | user / API | Real field names and realistic value ranges. |

## 5. Prerequisites

- Tools: none required. If the host can render HTML, a clickable low-fidelity prototype is a
  useful optional output.
- Skills that may run first: `product-planning` (supplies `requirements`).

## 6. Execution Instructions

1. **Define users and jobs.** List 1–3 user types and, for each, the 3–5 tasks they come to do,
   ranked by frequency × importance. This ranking drives layout priority.
2. **Map the flows.** For each top task, write the step sequence from entry point to success,
   including the error and empty paths. Remove any step that does not move the user forward.
3. **Inventory screens.** List every screen/view and modal, its purpose and the task(s) it serves.
4. **Set information architecture.** Define navigation (primary, secondary, contextual), naming
   in the user's vocabulary, and where each object lives. Keep primary navigation ≤ 7 items.
5. **Lay out each screen.** Describe the layout grid, regions and content hierarchy (what the eye
   sees first, second, third). Put the most frequent task above the fold. For dashboards: lead
   with 3–5 key metrics with comparison context (vs last period/target), then trends, then
   detail tables; every chart answers a named question.
6. **Specify every state** per screen: loading (skeletons, not spinners, for > 300 ms),
   empty (explain + primary action), partial, error (what happened + how to fix), success,
   and permission-restricted.
7. **Define interactions.** Primary action per screen (one), secondary actions, keyboard
   shortcuts for power users, confirmation only for destructive or irreversible actions, undo
   where possible, inline validation on blur with specific messages.
8. **Design for accessibility from the start.** Logical heading and focus order, targets ≥ 24×24
   CSS px (44 px on touch), never colour alone for meaning, visible focus states, text alternatives.
9. **Plan responsiveness.** State what collapses, stacks, hides behind disclosure or changes
   pattern (e.g. table → cards) at each breakpoint.
10. **Write the UX spec** (see Expected Outputs) and, if useful, an HTML wireframe.
11. **Review** against the Quality Checklist; walk each top task through the spec step by step.

## 7. Best Practices

- Recognition over recall: show options, recent items and defaults instead of asking users to remember.
- Consistency: one name per concept, one pattern per job across the product.
- Progressive disclosure: advanced settings behind "More options", not on the first screen.
- "Premium" comes from restraint: generous whitespace, a strict type hierarchy, aligned grids,
  few colours used purposefully, and polished states — not from decoration.
- Use real content and realistic data lengths when laying out; lorem ipsum hides problems.
- Write microcopy as part of the design: buttons say what they do ("Create invoice", not "Submit").

## 8. Common Mistakes

- Designing only the happy path; empty, error and loading states are then invented in code.
- Dashboards with a dozen equal-weight charts and no answer to "what should I do now?".
- Several primary buttons competing on one screen.
- Hiding core navigation behind a hamburger menu on desktop.
- Specifying visuals by adjectives ("clean, modern") instead of concrete layout and hierarchy.

## 9. Expected Outputs

`ux-spec` — a markdown document (e.g. `docs/ux-spec.md`) with: users and top tasks; flows;
screen inventory; navigation/IA; per-screen layout, hierarchy, components and all states;
interaction rules; responsive behaviour; accessibility notes; open questions. Optional: an
HTML wireframe or prototype.

## 10. Quality Checklist

- [ ] Every top task has a flow from entry to success, including error and empty paths.
- [ ] Every screen in the inventory has loading, empty, error and success states specified.
- [ ] Each screen has exactly one primary action.
- [ ] Navigation labels use the users' vocabulary and primary navigation has ≤ 7 items.
- [ ] Dashboard metrics (if any) show comparison context and each chart answers a stated question.
- [ ] Responsive behaviour is specified for mobile and desktop.
- [ ] Focus order, target sizes and non-colour cues are specified.
- [ ] A developer could build each screen without asking what goes where.

## 11. Examples

**Request:** "Design a premium SaaS dashboard for our invoicing product."

**Correct execution:** Identify users (finance admin, founder) and tasks (see cash position,
chase overdue invoices, create invoice). Flow for "chase overdue" from dashboard → filtered list
→ bulk reminder → confirmation. Dashboard layout: KPI row (outstanding, overdue, paid this month,
DSO, each vs last month), cash-flow trend, overdue table sorted by age with bulk actions. Specify
empty state for new accounts with "Create your first invoice". Hand tokens work to
`design-system`.

**Incorrect execution:** A list of twelve chart ideas and the words "sleek, modern, premium".

## 12. References

- Nielsen Norman Group, 10 usability heuristics: https://www.nngroup.com/articles/ten-usability-heuristics/
- WCAG 2.2 target size (minimum): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- Material Design 3, layout and states guidance: https://m3.material.io/foundations
