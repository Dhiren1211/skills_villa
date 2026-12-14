---
name: technical-seo
description: Audits and fixes the technical foundations of search performance — crawlability, indexability, canonicalization, rendering, Core Web Vitals, sitemaps, robots.txt, redirects, hreflang and structured data — and prioritizes fixes by impact. Use for SEO audits, when pages are not indexed or organic search traffic dropped, when launching or migrating a site, or when building public web pages.
license: MIT
---

# Technical SEO

## 1. Purpose

Make sure search engines can discover, crawl, render, understand and index the pages that
matter, quickly and without duplication, so content and on-page work can pay off.

## 2. When to Use

- "Audit my website's SEO", "why aren't my pages indexed?", "organic traffic dropped".
- Launching, redesigning or migrating a site.
- Building public pages that should rank (as a review of `frontend-code`).

## 3. When Not to Use

- Choosing target keywords: `keyword-research`.
- Rewriting titles and content for specific queries: `on-page-seo`, `seo-content`.
- Internal or logged-in apps that should not be indexed (just make sure they are `noindex`).

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Site URL or codebase | yes | user (`site-access`) / `frontend-code` | |
| Search Console / analytics data | no | user | Strongly improves diagnosis; never ask for passwords, ask for exports. |
| Important page types | no | user | Default: home, category/listing, product/article, landing pages. |

## 5. Prerequisites

- Tools: web fetching or a browser for live sites, or code access. Optional: Lighthouse /
  PageSpeed Insights, a crawler. Without live access, audit the code and say so.

## 6. Execution Instructions

1. **Inventory** key page types and sample 3–5 URLs per type.
2. **Robots and access**: fetch `/robots.txt`; confirm important paths are not disallowed and
   the sitemap is referenced. Check pages return 200 (not soft-404s) and staging/noindex tags
   are not left on production.
3. **Indexability**: for each sample, check `meta robots`/`X-Robots-Tag`, the canonical tag
   (self-referencing on canonical pages, absolute URL, consistent protocol/host/trailing slash),
   and that duplicates (parameters, sorting, http/https, www) canonicalize or redirect.
4. **Rendering**: confirm primary content and links exist in the server HTML (view source),
   not only after client-side JavaScript; links are real `<a href>` elements.
5. **Site architecture**: important pages within ~3 clicks of home, no orphan pages, sensible
   URL structure, breadcrumbs, paginated lists crawlable.
6. **Redirects and errors**: no redirect chains (> 1 hop) or loops; 301 for permanent moves;
   broken internal links fixed; useful 404 page returning 404.
7. **Sitemaps**: XML sitemap lists only canonical, indexable, 200-status URLs with accurate
   `lastmod`; submitted in Search Console.
8. **Performance**: measure Core Web Vitals (field data if available, else lab). Targets: LCP ≤ 2.5 s,
   INP ≤ 200 ms, CLS ≤ 0.1. Identify the causes (render-blocking resources, unoptimized images,
   heavy JavaScript).
9. **Structured data**: add/validate schema.org JSON-LD appropriate to page types
   (Organization, Product, Article, BreadcrumbList, FAQ only where visible), matching on-page content.
10. **International** (if applicable): `hreflang` pairs with return links and x-default.
11. **Mobile**: responsive, readable without zoom, tap targets adequate.
12. **Prioritize** findings by impact (pages affected × severity) and effort. Fix in code when
    you have access; otherwise give exact changes.

## 7. Best Practices

- Diagnose with data: Search Console coverage and performance reports beat guesses.
- Fix templates, not individual pages.
- Treat migrations as risky: URL mapping, 301s, and post-launch monitoring.

## 8. Common Mistakes

- Canonical tags pointing to non-indexable, redirected or different-content pages.
- Blocking CSS/JS in robots.txt, or using robots.txt to "noindex" pages.
- Client-only rendering of important content and navigation.
- Sitemaps full of redirected, noindexed or parameter URLs.
- Recommending generic fixes without checking the actual site.

## 9. Expected Outputs

`technical-seo-report`: findings table (issue, evidence, affected URLs/templates, impact,
effort, fix), Core Web Vitals summary, and the prioritized fix list; code fixes when in scope.

## 10. Quality Checklist

- [ ] robots.txt, meta robots and canonicals were checked on sampled URLs of each page type.
- [ ] Primary content and links are present in server-rendered HTML (or the gap is reported).
- [ ] Redirect chains, broken links and soft-404s were checked.
- [ ] Sitemap contains only canonical, indexable, 200 URLs.
- [ ] Core Web Vitals were measured or the reason they could not be is stated.
- [ ] Structured data is valid and matches visible content.
- [ ] Every finding has evidence and a concrete fix, ordered by impact.

## 11. Examples

**Request:** "Audit my website and improve organic search performance."

**Correct execution:** Fetch robots.txt (fine), sample product pages: canonicals point to
`http://` while the site is `https://`; faceted URLs are indexable and in the sitemap; product
links are injected client-side. Prioritized fixes: correct canonicals in the template,
`noindex`/canonical for facets and remove them from the sitemap, server-render product links.
LCP 3.8 s from an unoptimized hero image: serve responsive WebP with priority hints. Hand
keyword and content work to the other SEO skills.

**Incorrect execution:** "Add more keywords and build backlinks."

## 12. References

- Google Search Central, SEO starter guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Google, canonicalization: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- web.dev, Core Web Vitals: https://web.dev/articles/vitals
- schema.org: https://schema.org/
