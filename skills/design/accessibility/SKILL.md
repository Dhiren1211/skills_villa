---
name: accessibility
description: Audits and fixes interfaces for accessibility against WCAG 2.2 AA — semantic HTML, keyboard access, focus management, ARIA, colour contrast, motion and screen-reader behaviour — and reports issues by severity. Use when building or reviewing any user-facing UI, when asked for an accessibility or WCAG audit, or to make a site usable with keyboard and screen readers.
license: MIT
---

# Accessibility

## 1. Purpose

Ensure people using keyboards, screen readers, magnification, voice control or reduced motion
can complete every task. Target WCAG 2.2 level AA, verified by testing rather than assumed.

## 2. When to Use

- Any new user-facing UI (design review or implementation review).
- "Audit our site for accessibility / WCAG", "make this accessible", legal or procurement requirements.
- Bugs reported by assistive-technology users.

## 3. When Not to Use

- Back-end-only work with no user interface.
- Designing flows from scratch: `ui-ux-design` (which already designs accessibly); use this
  skill to review its output.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| The UI: URL, code, or UX spec | yes | user / `frontend-code` / `ux-spec` | Spec review finds design issues; code review finds implementation issues. |
| Conformance target | no | user | Default WCAG 2.2 AA. |
| Critical user journeys | no | user / `requirements` | Default: the primary task of each page. |

## 5. Prerequisites

- Tools: ability to read code; ideally a browser and an automated checker (axe-core, Lighthouse).
  Automated tools catch only part of WCAG issues, so manual checks below are mandatory.

## 6. Execution Instructions

1. **Pick the journeys** to test (sign-up, primary task, checkout, settings) and the pages they touch.
2. **Run automated checks** if a browser is available (axe or Lighthouse). Record results; do
   not stop here.
3. **Semantics.** One `h1`; heading levels not skipped; landmarks (`header`, `nav`, `main`,
   `footer`); lists as lists; tables with `th` and scope for data; buttons are `<button>`, links
   are `<a href>`. Native elements before ARIA; no ARIA that contradicts native semantics.
4. **Keyboard.** Every interactive element reachable with Tab in logical order, operable with
   Enter/Space/arrows as appropriate, no keyboard traps, visible focus indicator, a skip link
   to main content. Custom widgets follow the ARIA Authoring Practices pattern for their role.
5. **Focus management.** Modals trap focus, return focus to the trigger on close and close on
   Escape. After route changes or async updates, focus or announce the new content.
6. **Names and labels.** Every input has a visible `<label>`; icon-only buttons have an
   accessible name; images have meaningful `alt` or `alt=""` if decorative; link text makes
   sense out of context.
7. **Colour and contrast.** Text ≥ 4.5:1 (≥ 3:1 for large text), UI component boundaries and
   focus indicators ≥ 3:1. Information never conveyed by colour alone.
8. **Forms and errors.** Errors identified in text, associated with the field
   (`aria-describedby`), and announced; required fields indicated; no time limits without
   extension.
9. **Dynamic content.** Status messages via `role="status"`/`aria-live="polite"`; avoid
   auto-playing media; respect `prefers-reduced-motion`; no content flashing > 3 times/second.
10. **Responsiveness and zoom.** Usable at 320 CSS px width and 200% zoom without loss of
    content or horizontal scrolling for text; target size ≥ 24×24 CSS px.
11. **Fix or report.** Fix issues directly when you own the code. Otherwise report each with
    WCAG criterion, severity (blocker / serious / moderate / minor), location, and the fix.
12. **Re-test** fixed items with the same method.

## 7. Best Practices

- Native HTML first: a real `<button>` gives role, focus and keyboard behaviour for free.
- Test with a screen reader (NVDA, VoiceOver) on the critical journey when possible.
- Write alt text for the purpose of the image in context, not its appearance.
- Fix systemic causes (component library) rather than each page instance.

## 8. Common Mistakes

- Treating a green Lighthouse score as conformance.
- `div` with click handlers instead of buttons; `outline: none` without a replacement focus style.
- Placeholder text used as the only label.
- `aria-label` on non-interactive elements, or ARIA roles that override correct native ones.
- Modals that leave focus behind them.

## 9. Expected Outputs

`a11y-report`: findings table (criterion, severity, location, fix, status) plus the list of
journeys and methods tested. When you own the code: the fixes themselves, applied.

## 10. Quality Checklist

- [ ] Critical journeys were completed using only the keyboard.
- [ ] Every interactive element has a visible focus indicator and an accessible name.
- [ ] Text and UI contrast ratios meet AA (measured, not estimated).
- [ ] Forms have visible labels and programmatically associated error messages.
- [ ] Modals and dynamic updates manage focus and announcements correctly.
- [ ] Content works at 320 px width and 200% zoom; reduced motion is respected.
- [ ] Each finding cites a WCAG criterion and severity; fixed items were re-tested.

## 11. Examples

**Request:** "Check our signup flow for accessibility."

**Correct execution:** Run axe (2 issues), then keyboard test: the password visibility toggle
is a `div` (not focusable), errors appear only in red text, focus is lost after submit. Fix:
`<button aria-pressed>`, text errors linked with `aria-describedby` and announced, focus moved
to the error summary. Re-test. Report 5 findings, all fixed.

**Incorrect execution:** "Lighthouse accessibility score is 96, so it's accessible."

## 12. References

- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- WAI-ARIA Authoring Practices Guide: https://www.w3.org/WAI/ARIA/apg/
- axe-core rules: https://github.com/dequelabs/axe-core
