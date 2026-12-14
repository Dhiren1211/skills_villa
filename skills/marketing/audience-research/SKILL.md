---
name: audience-research
description: Defines who a product is for — ideal customer profile, segments, jobs-to-be-done, pains, buying triggers, objections and the exact words customers use — from interviews, reviews, communities and data. Use before positioning, campaigns, copy or launches, when asked about a target audience, buyer personas or ICP, or when marketing is not resonating.
license: MIT
---

# Audience Research

## 1. Purpose

Replace assumptions about customers with evidence, so strategy, messaging and copy speak to a
specific person's real situation in their own words.

## 2. When to Use

- Before a launch campaign, positioning work, landing page or ad copy.
- "Who is our target audience?", "build buyer personas", "define our ICP".
- Messaging is not converting and nobody can say why.

## 3. When Not to Use

- Usability testing of an interface: `ui-ux-design`.
- Keyword demand analysis: `keyword-research` (it can consume this output).

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Product/offer description | yes | user / `product-brief` | |
| Existing customer evidence | no | user | Interviews, support tickets, reviews, CRM data, surveys. |
| Hypothesized audience | no | user | |

## 5. Prerequisites

- Tools: web search for public evidence (competitor reviews, forums, communities). Respect
  sites' terms; do not scrape personal data.

## 6. Execution Instructions

1. **Gather evidence**: the user's own data first (best customers, churned customers, support
   themes); then public voice-of-customer sources: competitor reviews (G2, Capterra, app stores),
   Reddit/forums/communities, Q&A sites, social posts.
2. **Extract** quotes into a table: situation/trigger, job to be done, pain, desired outcome,
   alternatives used, objections, exact phrases.
3. **Find patterns**: group by job and context, not demographics. Note frequency and intensity
   of pains.
4. **Define the ICP** (for B2B: company type, size, industry, tech stack, trigger events,
   buyer and user roles; for B2C: situation, motivation, constraints).
5. **Segment**: 2–3 segments with distinct jobs or buying triggers; rank by value and
   reachability. Pick a primary segment.
6. **Map the buying journey**: trigger → research → evaluation criteria → decision makers →
   objections → what makes them switch.
7. **Build a messaging bank**: the customers' exact words for pains and outcomes, to feed copy.
8. **Label confidence**: evidence-based findings vs hypotheses to validate (with how to validate).

## 7. Best Practices

- Jobs and triggers predict buying better than age or job title alone.
- Quote, don't paraphrase: exact customer language is the raw material of good copy.
- Talk to churned and lost customers too; they reveal objections.

## 8. Common Mistakes

- Fictional personas ("Marketing Mary, 34, likes yoga") with no evidence.
- Targeting "everyone who could use it".
- Treating the founder's assumptions as research findings.

## 9. Expected Outputs

`audience-profile`: ICP, ranked segments, jobs/pains/outcomes table with evidence, buying
journey, objections, messaging bank of verbatim phrases, and confidence labels.

## 10. Quality Checklist

- [ ] Findings cite evidence (source and quote) or are labelled hypotheses.
- [ ] A primary segment is chosen with a reason.
- [ ] Triggers, jobs, pains, alternatives and objections are documented.
- [ ] The messaging bank contains verbatim customer phrases.
- [ ] No personal data was collected beyond what the sources publicly show for aggregate analysis.

## 11. Examples

**Request:** "Who should we target for our freelancer invoicing app?"

**Correct execution:** Mine competitor reviews and r/freelance threads: strongest pain is
chasing late payments ("I hate being the bad guy"), trigger is the first unpaid invoice.
Primary segment: solo creative freelancers billing 5–20 clients/month. Objection: "my clients
won't pay through a portal". Messaging bank of 25 verbatim phrases.

**Incorrect execution:** Three invented personas with stock-photo descriptions.

## 12. References

- Jobs to be Done overview (Christensen Institute): https://www.christenseninstitute.org/theory/jobs-to-be-done/
- April Dunford, Obviously Awesome (positioning inputs): https://www.aprildunford.com/books
