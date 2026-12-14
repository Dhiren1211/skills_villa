---
name: keyword-research
description: Finds and prioritizes the search queries a site should target — seed expansion, search intent classification, topic clustering, and mapping keywords to pages — producing a keyword map. Use for SEO strategy, before writing SEO content, when asked what to rank for, for a launch's search strategy, or when organic search performance needs improving.
license: MIT
---

# Keyword Research

## 1. Purpose

Identify what the target audience actually searches for, which of those queries the site can
credibly win, and which page should answer each one.

## 2. When to Use

- "What keywords should we target?", "SEO strategy", "improve organic search".
- Before writing blog posts, landing pages or a content calendar.
- Planning a product launch's search presence.

## 3. When Not to Use

- Fixing crawl/indexing issues: `technical-seo`.
- Paid search bidding strategy (related but different economics).

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Product/offer and audience | yes | user / `product-brief` / `audience-profile` | |
| Existing site pages | no | user / site | To map keywords to existing pages first. |
| Competitors | no | user | Otherwise identify them from the SERPs. |
| Keyword tool data | no | user | Volumes/difficulty from a tool export; otherwise use relative estimates and label them. |

## 5. Prerequisites

- Tools: web search to inspect live results pages (SERPs). Keyword volume tools are optional;
  never invent numeric search volumes.

## 6. Execution Instructions

1. **Seeds**: list 10–20 seed terms from the product's problems, solutions, features, use cases
   and the audience's own words (reviews, forums, sales calls).
2. **Expand**: for each seed, gather variations (modifiers: "best", "for <segment>", "vs",
   "alternative", "how to", "template", "pricing"), related searches and questions.
3. **Classify intent** for each keyword by inspecting the live results: informational,
   commercial investigation, transactional, navigational. The format ranking (guides, lists,
   product pages, tools) tells you what page type is needed.
4. **Assess opportunity**: relevance to the offer (0–3), business value (0–3), demand (tool
   volume, or relative estimate labelled as such), and difficulty (strength of ranking pages:
   are they big brands, exact-match pages, forums?).
5. **Cluster**: group keywords that the same page can satisfy (same intent, overlapping
   results) into topics. One primary keyword per cluster plus secondary variants.
6. **Map to pages**: assign each cluster to an existing page or a new page, with page type.
   Flag cannibalization (two pages targeting one cluster).
7. **Prioritize**: quick wins (existing pages ranking 5–20, high relevance), then high-value
   commercial clusters, then informational content that supports them.
8. **Deliver the keyword map**.

## 7. Best Practices

- Relevance and intent first; a smaller, high-intent keyword beats a large irrelevant one.
- Use the customer's vocabulary, not internal jargon.
- Bottom-of-funnel ("<category> software for <segment>", "<competitor> alternative") pages
  usually convert best for SaaS.

## 8. Common Mistakes

- Inventing search volumes or difficulty scores.
- Targeting a keyword with a page type that does not match intent (product page for a "how to").
- One page per keyword variant, causing cannibalization.
- Ignoring the existing pages that already rank.

## 9. Expected Outputs

`keyword-map`: table of clusters with primary keyword, secondary keywords, intent, page type,
target URL (existing/new), priority, and data source/confidence for volume figures.

## 10. Quality Checklist

- [ ] Seeds include the audience's own language, not only internal terms.
- [ ] Intent was determined from actual results pages for primary keywords.
- [ ] Each cluster maps to exactly one target page; cannibalization is flagged.
- [ ] Volume and difficulty figures cite their source, or are labelled as estimates.
- [ ] Priorities are justified (quick wins, value, intent).

## 11. Examples

**Request:** "Keyword research for our invoicing SaaS for freelancers."

**Correct execution:** Seeds from reviews ("get paid faster", "chase late payments"). Clusters:
"invoice template for freelancers" (transactional, template page), "how to chase a late
payment" (informational, guide), "<competitor> alternative" (commercial, comparison page),
"invoicing software for freelancers" (commercial, landing page). Mapped, prioritized, volumes
labelled "tool export 2026-12" or "estimate".

**Incorrect execution:** A list of 200 keywords with invented volumes and no page mapping.

## 12. References

- Google Search Central, how search works: https://developers.google.com/search/docs/fundamentals/how-search-works
- Google Search Console performance report: https://support.google.com/webmasters/answer/7576553
