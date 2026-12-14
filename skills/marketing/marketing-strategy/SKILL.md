---
name: marketing-strategy
description: Builds marketing and go-to-market strategy — positioning against alternatives, messaging hierarchy, channel selection, launch campaign plan, budget and KPIs. Use when asked for a marketing plan, go-to-market or GTM plan, positioning, messaging, or a launch campaign for a product, SaaS or feature.
license: MIT
---

# Marketing Strategy

## 1. Purpose

Decide who to win, what to say, where to say it and how to measure it, so every campaign asset
serves one coherent plan.

## 2. When to Use

- "Create a launch campaign for my SaaS product", "go-to-market plan", "marketing plan".
- "How should we position against X?", "our messaging is confusing".

## 3. When Not to Use

- Writing the actual copy: `copywriting` (consumes this output).
- Running and iterating experiments: `growth-marketing`.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Product and what's new | yes | user / `product-brief` | |
| Target audience | yes | `audience-profile` / user | If missing, run `audience-research` or state assumptions. |
| Goals, budget, timeline, team | no | user | Shape channel choices. |
| Competitors/alternatives | no | user | Include "do nothing" and spreadsheets. |

## 5. Prerequisites

- Skills that should run first when evidence is missing: `audience-research`.

## 6. Execution Instructions

1. **Set goals**: one primary business goal for the campaign (e.g. 300 trial sign-ups in 30
   days) and 2–3 supporting metrics.
2. **Position** (April Dunford style): competitive alternatives → unique attributes →
   value those attributes enable → best-fit customers → market category. Write a positioning
   statement.
3. **Messaging hierarchy**: one core message (value proposition), 3 supporting pillars each
   with proof points (features, data, testimonials), and objection handling.
4. **Choose channels** where the primary segment already pays attention; pick 2–4 for focus.
   For each: role (awareness, consideration, conversion), tactic, cost, owner.
5. **Plan the launch**: pre-launch (waitlist, teasers, beta users, assets), launch day (owned
   channels, communities, partners, press/Product Hunt where relevant), post-launch (follow-up,
   case studies, retargeting). Calendar with dates and owners.
6. **List assets** needed (landing page, emails, social posts, demo video, docs) with briefs.
7. **Measurement**: tracking plan (UTMs, conversion events), KPIs per channel, review cadence,
   and decision rules ("cut a channel if CAC > 2× target after 2 weeks").
8. **Risks and dependencies**: product readiness, budget, legal claims review.

## 7. Best Practices

- Focus wins: a few channels done well beat a presence everywhere.
- Message to the primary segment's trigger moment.
- Every claim needs proof; "best", "fastest" need evidence or removal.

## 8. Common Mistakes

- Starting with tactics ("let's do TikTok") before positioning.
- Messaging about features instead of outcomes.
- No measurement plan, so nobody knows what worked.
- Launch plans with no post-launch phase.

## 9. Expected Outputs

- `positioning`: positioning statement and messaging hierarchy with proof points.
- `marketing-plan`: goals/KPIs, channels with roles, launch calendar, asset list with briefs,
  measurement plan, risks.

## 10. Quality Checklist

- [ ] One primary goal with a number and a date.
- [ ] Positioning names the competitive alternatives and the differentiated value.
- [ ] Messaging pillars each have proof points.
- [ ] 2–4 focus channels chosen with reasons tied to the audience.
- [ ] Launch calendar covers pre-launch, launch and post-launch with owners.
- [ ] Every KPI has a tracking method.

## 11. Examples

**Request:** "Create a launch campaign for my SaaS product."

**Correct execution:** Goal: 300 trials in 30 days. Positioning vs spreadsheets and two
incumbents; core message on getting paid faster; channels: founder-led LinkedIn, two freelancer
communities, partner newsletter, Product Hunt; 4-week calendar; assets with briefs for
`copywriting`; UTM plan and weekly review rule.

**Incorrect execution:** A list of 25 marketing channels with "post consistently".

## 12. References

- April Dunford, positioning framework: https://www.aprildunford.com/books
- Google Analytics, campaign URL (UTM) parameters: https://support.google.com/analytics/answer/10917952
