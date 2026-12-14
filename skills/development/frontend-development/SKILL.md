---
name: frontend-development
description: Implements production-quality web frontends — responsive layouts, typed accessible components, state and data fetching, forms, and Core Web Vitals performance — from a UX spec or design. Use when building or changing a website, landing page, web app UI, or React/Vue/Svelte/HTML components. Not for designing the UX (ui-ux-design) or server logic (backend-development).
license: MIT
---

# Frontend Development

## 1. Purpose

Ship interfaces that match the design, work on every target viewport, are accessible and fast,
and are maintainable by the next developer.

## 2. When to Use

- "Build the landing page", "implement this dashboard", "create a React component for …".
- Turning a `ux-spec` and `design-tokens` into code.
- Fixing layout, responsiveness, client-state or frontend performance bugs.

## 3. When Not to Use

- Server endpoints, databases, auth logic: `backend-development`.
- Deciding flows and layouts from scratch: `ui-ux-design` first.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| What to build | yes | user / `ux-spec` | |
| Stack | yes | project | Detect from `package.json`/config; never switch frameworks unasked. |
| Design tokens / components | no | `design-tokens`, `component-specs` | Otherwise reuse the project's existing styles. |
| API contract | when data is remote | `api-contract` | Mock against it if the backend is not ready. |
| Copy | no | `copy` | Use real copy; avoid lorem ipsum in deliverables. |

## 5. Prerequisites

- Tools: file editing, a shell to install dependencies, run the dev server, type-check, lint
  and test. A browser for visual verification when available.

## 6. Execution Instructions

1. **Read the project.** Identify framework, router, styling approach, component library, state
   management, lint/type/test setup. Follow existing conventions.
2. **Plan components.** Break each screen into components (page → sections → reusable pieces).
   Reuse before creating. Decide which state is server state (fetch/cache), URL state
   (filters, tabs), and local UI state.
3. **Semantic structure first.** Build with semantic HTML (landmarks, headings, buttons, forms),
   then style. Mobile-first CSS; use the design tokens; layout with flex/grid.
4. **Implement components** with typed props (TypeScript where the project uses it), all states
   from the spec (loading, empty, error, success, disabled), and accessible names/focus styles.
5. **Data.** Fetch through one client layer; handle loading, errors and retries; never trust
   API data shape blindly (validate at the boundary if the project does). No secrets in
   frontend code: anything shipped to the browser is public.
6. **Forms.** Labels, input types and `autocomplete` attributes, inline validation, preserve
   input on error, disable double submission.
7. **Performance.** Optimize the LCP element (sized, prioritized image or text), reserve space
   for media to avoid layout shift, lazy-load below-the-fold media, code-split heavy routes,
   avoid long main-thread tasks. Targets: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
8. **SEO basics for public pages.** Unique `<title>` and meta description, one `h1`, crawlable
   links, server-rendered or pre-rendered content for important pages.
9. **Verify.** Run type-check, lint and tests. Load the page; check 375 px and 1280 px widths,
   keyboard navigation and the browser console for errors.

## 7. Best Practices

- Composition over configuration: small components with clear props.
- Keep derived data derived; do not duplicate state.
- Co-locate component, styles and tests.
- Prefer platform features (native form validation, `<dialog>`, CSS) before adding dependencies.
- Every added dependency must justify its bundle size.

## 8. Common Mistakes

- Desktop-only layouts that break at 375 px.
- Clickable `div`s, removed focus outlines, icon buttons without labels.
- Images without dimensions causing layout shift; huge unoptimized hero images.
- API keys or private tokens embedded in client bundles.
- Claiming it works without running the build or opening the page.

## 9. Expected Outputs

`frontend-code`: the implemented components/pages in the project, passing type-check, lint and
existing tests, plus a short note of what was verified (viewports, keyboard, console).

## 10. Quality Checklist

- [ ] Build, type-check and lint pass; existing tests pass.
- [ ] Layout verified at mobile (~375 px) and desktop (~1280 px) widths.
- [ ] All specified states (loading, empty, error, success) are implemented.
- [ ] All interactive elements are keyboard operable with visible focus and accessible names.
- [ ] No secrets or private keys appear in client code.
- [ ] Images have dimensions/alt text; the LCP element is not lazy-loaded.
- [ ] Public pages have a unique title, meta description and a single h1.

## 11. Examples

**Request:** "Build a modern SaaS landing page in our Next.js app."

**Correct execution:** Detect Next.js App Router + Tailwind. Components: Hero, LogoCloud,
Features, Pricing, FAQ, Footer CTA. Use `next/image` with priority on the hero image, semantic
sections, tokens from the design system, real copy. Verify with `npm run build`, check both
widths and keyboard tabbing, no console errors.

**Incorrect execution:** Adding a new UI library and CSS-in-JS to a Tailwind project, and
reporting success without running the build.

## 12. References

- web.dev Core Web Vitals: https://web.dev/articles/vitals
- MDN, HTML elements reference: https://developer.mozilla.org/en-US/docs/Web/HTML/Element
- React documentation: https://react.dev/learn
