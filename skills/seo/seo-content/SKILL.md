---
name: seo-content
description: Plans and writes search-driven content — content briefs, articles, pillar pages and content refreshes — that match search intent, demonstrate expertise and earn organic traffic. Use when asked for SEO content, blog posts, a content strategy or calendar, content briefs, or to grow organic traffic through content.
license: MIT
---

# SEO Content

## 1. Purpose

Produce content that deserves to rank: it answers the searcher's question better than what
currently ranks, reflects real expertise, and moves readers toward the business goal.

## 2. When to Use

- "Write a blog post about …", "content strategy for organic growth", "content brief".
- Refreshing articles whose traffic is decaying.
- Building topic clusters around a product's core themes.

## 3. When Not to Use

- Short persuasive copy (headlines, ads, landing pages): `copywriting`.
- Page-level tweaks to existing pages: `on-page-seo`.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Topic / target keyword cluster | yes | `keyword-map` / user | |
| Audience and their level | yes | `audience-profile` / user | |
| Expertise sources | no | user | Product docs, SMEs, data, customer stories make content unique. |
| Brand voice and CTA | no | user | |

## 5. Prerequisites

- Tools: web search to review current top results and verify facts.
- Never fabricate statistics, quotes, studies or customer stories.

## 6. Execution Instructions

1. **Analyze the SERP** for the primary keyword: format, depth, subtopics, angle, freshness, and
   what the top results all miss.
2. **Write a brief**: audience, search intent, primary/secondary keywords, angle (what makes
   this piece more useful), outline with h2/h3, questions to answer, sources/data to use,
   internal links (to and from), CTA, target length (as long as needed, no padding).
3. **Draft**: answer the core question in the first paragraph; then depth in skimmable sections
   with examples, steps, visuals/tables where they clarify; plain language at the audience's level.
4. **Add experience and evidence**: first-hand examples, original data, screenshots, expert input;
   cite sources inline with links; date-stamp time-sensitive claims.
5. **On-page elements**: title tag, meta description, h1, URL slug, image alt text, schema
   type, internal links.
6. **Edit**: cut filler, verify every fact and number against its source, check the outline
   covers every question in the brief, read it as the target reader.
7. **For refreshes**: compare with current SERP, update outdated facts, add missing subtopics,
   improve the intro, keep the URL, update the date only if content materially changed.

## 7. Best Practices

- One piece, one primary intent.
- Pillar page + cluster articles interlinked for core themes.
- Unique value (data, experience, tools, templates) is what makes content linkable and durable.
- Write headings people would search or scan for.

## 8. Common Mistakes

- Rewriting the top 3 results into a fourth, generic article.
- Fake statistics, invented quotes or "studies show" without a source.
- Long intros before answering the question.
- Keyword density targets that make sentences awkward.

## 9. Expected Outputs

`seo-content`: the content brief and the finished draft (markdown) with title tag, meta
description, slug, internal links, schema suggestion and a source list.

## 10. Quality Checklist

- [ ] The piece matches the dominant search intent observed in the SERP.
- [ ] The core question is answered in the opening paragraph.
- [ ] It contains at least one element of unique value (example, data, template, experience).
- [ ] Every statistic and claim cites a verifiable source; none are invented.
- [ ] Title tag, meta description, slug, internal links and CTA are provided.

## 11. Examples

**Request:** "Write an SEO article on how freelancers can get paid faster."

**Correct execution:** SERP shows listicles with generic tips. Angle: a step-by-step payment
terms playbook with email templates and a late-fee calculator. Brief, draft with templates,
sources for payment-term statistics, links to the invoicing landing page.

**Incorrect execution:** "10 Tips to Get Paid Faster" restating the top results, citing "studies".

## 12. References

- Google, creating helpful, reliable, people-first content: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- Google Search Quality Rater Guidelines (E-E-A-T): https://developers.google.com/search/docs/fundamentals/creating-helpful-content#eat
