---
name: growth-marketing
description: Designs and prioritizes growth experiments across the funnel — acquisition, activation, retention, referral and revenue — with metrics, tracking and decision rules. Use when asked for growth marketing, growth experiments, improving conversion or activation, funnel analysis, referral programs, or the post-launch growth plan of a campaign.
license: MIT
---

# Growth Marketing

## 1. Purpose

Find the constraint in the funnel and run disciplined experiments to move it, so growth comes
from evidence rather than activity.

## 2. When to Use

- "Grow sign-ups / activation / retention", "growth experiments", "improve conversion".
- The post-launch phase of a launch campaign.
- Designing referral, onboarding or lifecycle email programs.

## 3. When Not to Use

- Positioning and channel strategy from scratch: `marketing-strategy` first.
- Writing the copy for experiments: `copywriting`.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Product and business model | yes | user | |
| Funnel data | no | user | Visits, sign-ups, activation, retention, revenue by stage; otherwise plan instrumentation first. |
| Marketing plan / audience | no | `marketing-plan`, `audience-profile` | |

## 5. Prerequisites

- Tools: none required; analytics exports improve the diagnosis.

## 6. Execution Instructions

1. **Define the north-star metric** and the activation event (the moment users first get value,
   e.g. "sent first invoice").
2. **Map the funnel** with numbers per stage (AARRR: acquisition, activation, retention,
   referral, revenue). If data is missing, the first experiment is instrumentation.
3. **Find the biggest constraint**: the stage with the largest drop relative to benchmarks or
   to its impact on the north star. Retention problems come before acquisition spend.
4. **Generate ideas** for that stage from audience research, session recordings, support
   tickets and competitor teardown.
5. **Write each experiment**: hypothesis ("Because <evidence>, we believe <change> for
   <segment> will increase <metric> by <x>"), metric, minimum sample/duration, guardrail
   metrics, effort.
6. **Prioritize with ICE** (impact, confidence, ease 1–10) and pick 2–3 to run.
7. **Define decision rules** before running: ship, iterate or kill thresholds.
8. **Plan loops**: referral incentives, lifecycle emails tied to activation, onboarding
   checklists — each designed as an experiment.
9. **Review cadence**: weekly results log; document learnings even from failed experiments.

## 7. Best Practices

- Fix activation and retention before pouring money into acquisition.
- One primary metric per experiment, with guardrails (e.g. refunds, unsubscribe rate).
- Small samples cannot detect small effects; size experiments realistically or test bigger changes.

## 8. Common Mistakes

- Running many simultaneous tests on the same page with tiny traffic.
- Declaring winners from noise or peeking early.
- Dark patterns that raise a metric and destroy trust (hidden cancellation, fake urgency).
- Experiments without a written hypothesis.

## 9. Expected Outputs

`growth-experiments`: north-star and activation definitions, funnel with numbers or
instrumentation plan, prioritized experiment backlog (hypothesis, metric, ICE, decision rule),
and the review cadence.

## 10. Quality Checklist

- [ ] North-star metric and activation event are defined.
- [ ] The funnel constraint is identified with data, or instrumentation is the first step.
- [ ] Every experiment has a hypothesis, primary metric, guardrail and decision rule.
- [ ] Experiments are prioritized with a stated scoring method.
- [ ] No experiment relies on deceptive tactics.

## 11. Examples

**Request:** "Plan growth after our SaaS launch."

**Correct execution:** Activation = first invoice sent; 41% of sign-ups never activate.
Experiments: onboarding with a pre-filled sample invoice (ICE 8/6/8), import clients from CSV
(7/6/5), day-1 nudge email (6/7/9). Decision rule: ship if activation +5 points with no rise in
support tickets.

**Incorrect execution:** "Post more on social media and run ads."

## 12. References

- Dave McClure, AARRR startup metrics: https://www.slideshare.net/dmc500hats/startup-metrics-for-pirates-long-version
