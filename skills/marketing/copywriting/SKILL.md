---
name: copywriting
description: Writes persuasive, honest marketing copy — headlines, landing pages, emails, ads, CTAs and product descriptions — grounded in positioning and the customer's own words, with variants for testing. Use when asked to write or improve copy for a website, landing page, launch, email campaign, cold email, ad or product page.
license: MIT
---

# Copywriting

## 1. Purpose

Move a specific reader to a specific action by making the value clear, believable and
relevant to their situation, in as few words as that takes.

## 2. When to Use

- "Write the landing page copy", "write launch emails", "improve this headline", "ad copy".
- Any marketing asset in a campaign plan.

## 3. When Not to Use

- Long-form search content: `seo-content`.
- Product UI microcopy inside an app: handled in `ui-ux-design`.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Offer and the action wanted | yes | user | |
| Audience and their words | yes | `audience-profile` / user | |
| Positioning and proof | no | `positioning` / user | Testimonials, data, logos, guarantees. |
| Brand voice, constraints | no | user | Length limits, legal requirements. |
| Target keywords | no | `keyword-map` | For pages that must rank. |

## 5. Prerequisites

- Tools: none. Never invent testimonials, statistics, customer names or guarantees.

## 6. Execution Instructions

1. **Pin the brief**: reader, their awareness stage (unaware → most aware), the one action, the
   core promise, top objection.
2. **Pick a structure** that fits awareness: problem-agitate-solution for problem-aware readers;
   direct offer for product-aware; story for unaware.
3. **Write headline options** (at least 5): outcome-led and specific; use the customer's words.
   Choose the clearest, not the cleverest.
4. **Landing page order** (adapt as needed): headline + subhead (what it is, for whom, outcome) →
   primary CTA → proof (logos/testimonial) → problem → solution/how it works (3 steps) →
   benefits with proof → objection handling/FAQ → final CTA.
5. **Write benefits, then features**: each feature translated to "so you can…". Concrete
   numbers only when sourced.
6. **CTAs** say what happens ("Start free trial — no card needed"), one primary CTA per view.
7. **Emails**: one idea, one CTA; subject lines tested in pairs; preview text written; plain
   language. Cold email: relevance in the first line, short, an easy reply ask, unsubscribe.
8. **Edit**: cut 20%; remove jargon and weasel words; read aloud; check every claim is true and
   supportable; check length limits per channel.
9. **Deliver variants** for the highest-leverage elements (headline, CTA) for testing.

## 7. Best Practices

- Clarity beats cleverness; specificity beats superlatives.
- Use voice-of-customer phrases from research.
- Proof near claims: testimonial next to the benefit it supports.
- Urgency and scarcity only when real.

## 8. Common Mistakes

- Clever headlines that don't say what the product does.
- Feature lists without outcomes.
- Invented social proof or statistics.
- Multiple competing CTAs.
- Fake urgency ("only 2 left!" when unlimited).

## 9. Expected Outputs

`copy`: final copy per asset in markdown (with sections marked), headline/CTA variants, and
notes on claims needing substantiation.

## 10. Quality Checklist

- [ ] The headline says what it is or what outcome it gives, for whom.
- [ ] Each asset has exactly one primary CTA describing what happens next.
- [ ] Every claim is true and supported; no invented testimonials or numbers.
- [ ] Customer language from research appears in headlines or benefits.
- [ ] Channel length limits are respected.
- [ ] At least 3 headline variants are provided for testing.

## 11. Examples

**Request:** "Write the hero section for our freelancer invoicing tool."

**Correct execution:** Headline: "Get paid without chasing clients." Subhead: "Invoices that
remind, follow up and collect for you — built for freelancers." CTA: "Create your first invoice
free". Proof: a real testimonial supplied by the user. Variants provided.

**Incorrect execution:** "Revolutionizing the future of financial workflows" with a
"Learn more" button.

## 12. References

- Nielsen Norman Group, how users read on the web: https://www.nngroup.com/articles/how-users-read-on-the-web/
- US FTC, advertising and marketing basics (truthful claims): https://www.ftc.gov/business-guidance/advertising-marketing
