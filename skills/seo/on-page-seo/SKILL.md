---
name: on-page-seo
description: Optimizes individual pages for their target queries — title tags, meta descriptions, headings, content-intent match, internal links, images and structured-data opportunities — without degrading readability. Use when improving rankings of specific pages, auditing page-level SEO, or reviewing new landing pages and articles before publishing.
license: MIT
---

# On-Page SEO

## 1. Purpose

Make each important page the clearest, most complete answer to its target query, and signal
that clearly to search engines through titles, headings, links and structure.

## 2. When to Use

- "Optimize this page for SEO", "why does this page rank on page 2?", "improve rankings".
- Reviewing new landing pages or articles before publication.
- As part of an SEO audit after technical issues are known.

## 3. When Not to Use

- Site-wide crawling, indexing and speed issues: `technical-seo`.
- Deciding which keywords to target: `keyword-research`.
- Writing a new article from scratch: `seo-content`.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Page(s) to optimize | yes | user / `frontend-code` / `copy` | URL or source. |
| Target keyword cluster per page | yes | `keyword-map` / user | If missing, infer the obvious primary query and label it. |
| Current rankings/CTR | no | user (Search Console export) | |

## 5. Prerequisites

- Tools: page access (fetch or code); web search to inspect what currently ranks.

## 6. Execution Instructions

1. **Confirm intent**: look at the top results for the primary keyword. Note the dominant page
   type, depth, subtopics covered and freshness. The page must match that intent.
2. **Title tag**: unique, ~50–60 characters, primary keyword near the start, a reason to click
   (benefit, specificity, year if freshness matters), brand at the end if space allows.
3. **Meta description**: ~140–160 characters, summarizes the page's value and matches intent;
   it influences clicks, not rankings.
4. **Headings**: one `h1` that states the topic (can differ from the title); `h2`/`h3` that
   cover the subtopics searchers expect, in a logical outline.
5. **Content gap**: compare subtopics with the top results; add what is missing that genuinely
   helps (answers, examples, data, comparisons). Answer the main question early.
6. **Internal links**: link to the page from relevant pages with descriptive anchor text; link
   out from it to deeper related pages. Fix orphaned pages.
7. **URL**: short, descriptive, hyphenated. Change existing URLs only with a 301 redirect and a
   strong reason.
8. **Images**: descriptive file names and alt text, compressed, dimensions set.
9. **Structured data**: identify applicable schema (Product, Article, BreadcrumbList, FAQ only for
   visible FAQs) and hand off/implement JSON-LD.
10. **E-E-A-T signals**: author/byline and credentials where relevant, sources cited, updated date
    for time-sensitive content.
11. **Deliver changes** as concrete before → after edits (or apply them in code).

## 7. Best Practices

- Write for the searcher first; keywords appear naturally when the content answers the query.
- Optimize the pages that already rank 5–20 first: biggest gains for least effort.
- Track changes with dates so results can be attributed.

## 8. Common Mistakes

- Keyword stuffing, or forcing exact-match phrases into unnatural sentences.
- Duplicate titles and descriptions across templates.
- Multiple `h1`s or headings used for styling.
- Optimizing a page for a query whose intent it cannot satisfy.

## 9. Expected Outputs

`onpage-recommendations`: per page — target query and intent, before/after title, description
and headings, content additions, internal links to add, schema, and priority.

## 10. Quality Checklist

- [ ] Each page's intent was checked against live results.
- [ ] Titles are unique, ≤ ~60 characters and lead with the primary topic.
- [ ] Each page has one h1 and a logical heading outline.
- [ ] Content gaps versus ranking pages are addressed with useful additions.
- [ ] At least two relevant internal links point to each optimized page with descriptive anchors.
- [ ] Recommendations are concrete before/after edits, not general advice.

## 11. Examples

**Request:** "Our pricing page ranks #14 for 'invoicing software for freelancers'."

**Correct execution:** SERP shows comparison-style landing pages. Retitle to "Invoicing Software
for Freelancers — Get Paid 2x Faster | Acme"; new h1; add sections on recurring invoices, late
reminders and a comparison table; link from the blog's 6 invoicing articles; add Product schema.

**Incorrect execution:** "Add the keyword 10 more times."

## 12. References

- Google Search Central, title links: https://developers.google.com/search/docs/appearance/title-link
- Google, creating helpful, reliable, people-first content: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- Google, snippets and meta descriptions: https://developers.google.com/search/docs/appearance/snippet
