---
name: product-planning
description: Turns a product idea into clear requirements — problem, users, MVP scope, non-goals, user stories with acceptance criteria, priorities and risks. Use when starting a new app, product or major feature, when asked for a PRD, MVP plan, feature spec or user stories, or before building anything whose scope is unclear.
license: MIT
---

# Product Planning

## 1. Purpose

Decide what to build and what not to build before code is written, so that design and
engineering skills work from the same explicit requirements instead of guesses.

## 2. When to Use

- "Build a task management app", "plan the MVP", "write a PRD", "what features do we need?".
- A build request where users, scope or success criteria are not stated.

## 3. When Not to Use

- A tightly specified change ("add a CSV export button to the invoices table").
- Market positioning and messaging: `marketing-strategy`.
- Screen design: `ui-ux-design` (it consumes this skill's output).

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Idea or problem statement | yes | user / `product-brief` | One sentence is enough to start. |
| Target users | no | user | If unknown, propose 1–2 and label them as assumptions. |
| Constraints (deadline, budget, stack, compliance) | no | user / project | |

## 5. Prerequisites

- Tools: none.
- Ask at most 3 clarifying questions, and only if the answers change scope; otherwise proceed
  with labelled assumptions.

## 6. Execution Instructions

1. **Problem statement.** Who has what problem, how they solve it today, and why that is not
   good enough. One paragraph.
2. **Users and jobs.** 1–3 user types with their primary jobs-to-be-done.
3. **Success metrics.** 2–4 measurable outcomes (e.g. "a new user creates and completes a task
   within 2 minutes"; "weekly active teams").
4. **Scope the MVP.** List candidate features, then classify with MoSCoW. The MVP is the Musts:
   the smallest set that delivers the primary job end to end. Write explicit **non-goals**.
5. **User stories.** For each Must: "As a <user>, I want <capability> so that <outcome>", with
   acceptance criteria in Given/When/Then form, including at least one failure/edge case.
6. **Non-functional requirements.** Auth and roles, data privacy, performance targets,
   accessibility (WCAG 2.2 AA), platforms, offline needs, audit/logging, integrations.
7. **Data and entities.** Name the core entities and their relationships in plain language
   (handed to `database-design`).
8. **Risks and open questions.** Technical, product and legal risks with a mitigation or a
   decision owner.
9. **Milestones.** Order the work into vertical slices that each produce something usable.
10. **Write the requirements document** and confirm scope with the user if anything is a big assumption.

## 7. Best Practices

- Vertical slices over horizontal layers: "create and complete a task" before "all backend endpoints".
- Acceptance criteria must be testable; `testing-strategy` turns them into tests.
- Non-goals prevent scope creep; they are as important as goals.
- Keep it short: a good MVP requirements doc fits on two pages.

## 8. Common Mistakes

- Feature lists with no user, problem or success metric.
- MVPs that include billing, admin panels, integrations and AI "because we'll need them".
- Acceptance criteria like "works well" or "is fast".
- Silent assumptions about authentication, multi-tenancy or data retention.

## 9. Expected Outputs

- `requirements`: markdown doc (e.g. `docs/requirements.md`) with problem, users, metrics,
  MVP scope, non-goals, non-functional requirements, entities, risks, milestones.
- `user-stories`: stories with Given/When/Then acceptance criteria (in the same doc or separate).

## 10. Quality Checklist

- [ ] Problem, users and 2–4 measurable success metrics are stated.
- [ ] MVP features are classified (MoSCoW) and non-goals are explicit.
- [ ] Every Must has a user story with testable acceptance criteria, including an edge case.
- [ ] Non-functional requirements cover auth, privacy, performance and accessibility.
- [ ] Core entities and relationships are named.
- [ ] Assumptions are labelled as assumptions.

## 11. Examples

**Request:** "Build a task management application."

**Correct execution:** Assume small teams (3–15 people) as primary users, labelled. Musts:
accounts, projects, tasks with assignee/due date/status, list and board views, comments. Won't
(for MVP): time tracking, Gantt charts, integrations. Stories with criteria such as "Given a
task with a due date in the past, when I open My Tasks, then it appears in Overdue". Entities:
User, Team, Project, Task, Comment. Hand off to design and database skills.

**Incorrect execution:** A 40-item feature list with no priorities, starting with "AI assistant".

## 12. References

- Atlassian, user stories and acceptance criteria: https://www.atlassian.com/agile/project-management/user-stories
- Gherkin (Given/When/Then) reference: https://cucumber.io/docs/gherkin/reference/
