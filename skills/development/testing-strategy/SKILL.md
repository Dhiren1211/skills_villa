---
name: testing-strategy
description: Plans and writes risk-based automated tests — unit, integration and end-to-end — derived from requirements and acceptance criteria, runs them and reports results honestly. Use when building an application or feature that needs tests, when asked for a test plan, test coverage, e2e tests or QA, or before shipping critical flows like auth and payments.
license: MIT
---

# Testing Strategy

## 1. Purpose

Give justified confidence that the software does what the requirements say, with the fewest,
fastest, least brittle tests that cover the real risks.

## 2. When to Use

- After or during implementation of a feature or application.
- "Write tests", "add e2e tests", "what should we test?", "QA this before launch".
- Bugs that escaped to production (add a regression test first).

## 3. When Not to Use

- Pure prototypes where the user explicitly declined tests (state what is untested).
- Security penetration testing: `security-review`.
- Evaluating LLM/agent quality: `agent-evaluation`.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Requirements / acceptance criteria | yes | `requirements` / user | Otherwise infer from the code and label it. |
| Code under test | yes | `frontend-code`, `backend-code`, project | |
| Existing test tooling | no | project | Use it; do not introduce a second framework. |

## 5. Prerequisites

- Tools: a shell to install and run test runners; a browser driver (e.g. Playwright) for e2e
  tests if the project has or allows one.

## 6. Execution Instructions

1. **Inventory risk.** List features and rate each by impact of failure × likelihood (complex
   logic, money, auth, data loss, external integrations score high).
2. **Choose levels per risk.** Pure logic → unit tests. Endpoints, database queries and
   integrations → integration tests with a real test database where feasible. A few critical
   user journeys (sign-up, core task, checkout) → end-to-end tests.
3. **Map acceptance criteria to tests.** Each Given/When/Then becomes at least one test,
   including the failure and edge cases (empty input, boundaries, permission denied, network
   failure, duplicate submission).
4. **Write tests** following the project's framework and conventions: Arrange–Act–Assert,
   one behaviour per test, descriptive names ("rejects expired invitation token").
5. **Make tests deterministic**: control time, randomness and network (fake external services
   at the boundary); isolate data per test; use role/label-based selectors in UI tests, never
   brittle CSS paths or fixed sleeps.
6. **Run the suite.** Fix failing tests caused by test bugs; report failures caused by product
   bugs (or fix them if in scope).
7. **Add to CI** if a pipeline exists.
8. **Report**: what is covered, what is deliberately not, results of the run (numbers), and
   known flaky or skipped tests.

## 7. Best Practices

- Test behaviour through public interfaces, not implementation details.
- A failing test first for every bug fix (regression test).
- Coverage percentage is a smell detector, not a goal; critical-path coverage matters.
- Keep the e2e layer small and stable; push detail down to unit/integration tests.

## 8. Common Mistakes

- Snapshot tests of whole pages that break on every change and catch nothing.
- Mocking the unit under test, or mocking so much that tests only test mocks.
- `sleep(2000)` in e2e tests instead of waiting for observable state.
- Reporting "all tests pass" without running them, or after skipping failures.

## 9. Expected Outputs

- `test-suite`: test files in the project's structure.
- `test-report`: risk map, coverage of acceptance criteria, command used, pass/fail counts,
  and known gaps.

## 10. Quality Checklist

- [ ] Every high-risk feature has tests at an appropriate level.
- [ ] Every acceptance criterion maps to at least one test, including failure cases.
- [ ] Tests are deterministic (time, randomness and network controlled).
- [ ] The suite was actually run; the report gives the command and real pass/fail counts.
- [ ] Untested areas are listed explicitly.

## 11. Examples

**Request:** "Add tests to our task app before launch."

**Correct execution:** Risks: permissions between teams, task state transitions, due-date
logic. Unit tests for overdue calculation across time zones (fixed clock); integration tests
asserting a non-member gets 403 on another team's task; one Playwright journey: sign up →
create project → add and complete task. Run: 46 passed, 0 failed. Not covered: email delivery.

**Incorrect execution:** 120 trivial getter tests and a claim of "90% coverage" with no
permission tests.

## 12. References

- Martin Fowler, The Practical Test Pyramid: https://martinfowler.com/articles/practical-test-pyramid.html
- Testing Library guiding principles: https://testing-library.com/docs/guiding-principles
- Playwright best practices: https://playwright.dev/docs/best-practices
