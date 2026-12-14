---
name: design-system
description: Defines a design system — colour, typography, spacing, radius, elevation and motion tokens plus component variants and states — that gives an interface a consistent, premium visual language. Use when asked for a design system, design tokens, style guide, colour palette, type scale, theming or dark mode, or when a UI must look polished and consistent across many screens. Not for screen flows (ui-ux-design) or writing component code (frontend-development).
license: MIT
---

# Design System

## 1. Purpose

Create a small, coherent set of design decisions (tokens) and component specifications that
make every screen look like it belongs to the same product, and that developers can implement
without interpretation.

## 2. When to Use

- "Create a design system / style guide / tokens for our app."
- A UI must feel "premium", "polished" or "consistent" across multiple screens.
- Adding dark mode or theming.
- An existing UI has drifted into dozens of one-off colours, sizes and shadows.

## 3. When Not to Use

- Single static page with an existing brand kit: apply the kit directly.
- Screen flows, layout and interaction design: `ui-ux-design`.
- Logo or brand identity creation.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Brand assets (logo, brand colours, fonts) | no | user / `brand-guidelines` | If absent, derive a neutral-plus-one-accent palette and say so. |
| UX spec or screen list | no | `ux-spec` | Determines which components need specs. |
| Implementation stack | yes | project | Tokens must map onto it (CSS variables, Tailwind config, etc.). |

## 5. Prerequisites

- Tools: none. A contrast checker (or computing WCAG contrast ratios directly) is required for
  colour decisions.
- Skills that may run first: `ui-ux-design`.

## 6. Execution Instructions

1. **Audit what exists.** If there is a codebase or brand guide, list current colours, fonts,
   sizes, radii and shadows. Consolidate before inventing.
2. **Define colour tokens in two layers.** Primitive palette (e.g. `gray-50…950`, `brand-50…950`)
   then semantic tokens that components use (`bg`, `bg-subtle`, `fg`, `fg-muted`, `border`,
   `primary`, `primary-fg`, `danger`, `warning`, `success`, `focus-ring`). Components reference
   semantic tokens only.
3. **Verify contrast.** Body text ≥ 4.5:1, large text and UI component boundaries ≥ 3:1 against
   their backgrounds, in every theme. Adjust lightness, not hue, to pass.
4. **Define typography.** One or two families. A modular scale (e.g. 12, 14, 16, 18, 20, 24, 30,
   36, 48) with line heights (≈1.5 body, ≈1.2 headings), weights (2–3), and roles (`display`,
   `h1`–`h4`, `body`, `body-sm`, `caption`, `mono`). Body text ≥ 16 px on the web.
5. **Define spacing** on a 4 px base (4, 8, 12, 16, 24, 32, 48, 64, 96) and use it for padding,
   gaps and layout. Define radius (e.g. 4/8/12/full), elevation (2–4 shadow levels), borders,
   z-index layers and motion (durations 100–300 ms, standard easing; respect
   `prefers-reduced-motion`).
6. **Specify components** needed by the UX spec (at minimum: button, input, select, checkbox,
   card, table, modal, toast, badge, tabs, navigation). For each: anatomy, variants
   (primary/secondary/ghost/danger), sizes, and states (default, hover, active, focus-visible,
   disabled, loading, error), all expressed in tokens.
7. **Theme.** For dark mode, redefine semantic tokens, not components. Use elevated surfaces
   that get lighter, not shadows, to show depth in dark themes.
8. **Map to the stack.** Output tokens in the project's format: CSS custom properties, a
   Tailwind theme extension, or a tokens JSON (W3C Design Tokens format) plus the CSS.
9. **Document usage rules**: when to use each variant, spacing between common elements, do/don't.

## 7. Best Practices

- Fewer tokens, used consistently, look more premium than many tokens used loosely.
- One accent colour for interactive emphasis; status colours only for status.
- Name tokens by role (`fg-muted`), never by value (`gray-500-text`).
- Keep a visible focus ring token with ≥ 3:1 contrast against adjacent colours.
- Prefer system or well-hinted web fonts; limit font files to what you use.

## 8. Common Mistakes

- Components referencing primitive colours directly, so theming breaks.
- Brand colour used for text on white without checking contrast.
- Shadows on everything; elevation loses meaning.
- Dark mode made by inverting colours, producing harsh pure-white text on pure black.
- Introducing a second styling system alongside the project's existing framework.

## 9. Expected Outputs

- `design-tokens`: token source (CSS variables / Tailwind config / tokens JSON) in the project.
- `component-specs`: markdown documenting each component's anatomy, variants, sizes, states and usage rules.

## 10. Quality Checklist

- [ ] Colour tokens exist in primitive and semantic layers; components use semantic tokens only.
- [ ] All text/background pairs meet WCAG AA contrast in every theme (ratios recorded).
- [ ] Type scale, spacing scale, radius, elevation and motion tokens are defined.
- [ ] Every specified component lists variants and all interactive states including focus-visible and disabled.
- [ ] Tokens are delivered in the project's actual styling format.
- [ ] Reduced-motion behaviour is defined.

## 11. Examples

**Request:** "Make our analytics app look premium and consistent."

**Correct execution:** Audit finds 23 greys and 9 shadows. Consolidate to a 10-step neutral and
one indigo accent; semantic tokens; type scale from 12 to 36 with Inter; 4 px spacing; two
shadow levels; specs for button, input, table, card, tabs, toast. Output a Tailwind theme
extension plus CSS variables for light/dark, with a contrast table.

**Incorrect execution:** A mood board of adjectives and three hex codes with no states or contrast checks.

## 12. References

- W3C Design Tokens Community Group format: https://www.designtokens.org/
- WCAG 2.2 contrast (minimum): https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- WCAG 2.2 non-text contrast: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
