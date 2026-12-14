---
name: source-verification
description: Verifies sources and claims before they are used — credibility and independence checks, tracing claims to primary evidence, cross-checking facts, dates and figures, and flagging conflicts or unverifiable statements. Use when fact-checking, verifying research sources, checking whether a claim is true, or before publishing a report, article or decision memo built on web sources.
license: MIT
---

# Source Verification

## 1. Purpose

Make sure every claim that reaches the reader is accurate, attributed to evidence, and carries
an honest confidence level.

## 2. When to Use

- Between `web-discovery` and `research-synthesis`.
- "Is this true?", "fact-check this article", "verify these numbers".
- Before publishing content containing statistics, quotes or claims about third parties.

## 3. When Not to Use

- Claims about the user's own codebase or data: test or query them directly.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Sources and claims to verify | yes | `source-list` / user | |

## 5. Prerequisites

- Tools: web search/fetch to reach original sources; without it, verify only against provided
  material and lower confidence accordingly.

## 6. Execution Instructions

1. **List the claims** that matter to the conclusions (facts, numbers, dates, quotes, causal statements).
2. **Assess each source**: who published it, their expertise, incentives (vendor claims about
   their own product), editorial standards, date, and whether it cites evidence.
3. **Trace to origin**: follow each important claim to the primary source (paper, dataset,
   filing, official statement). Check the original says what the secondary source claims,
   including scope, units and caveats.
4. **Corroborate**: confirm key claims with an independent second source, or one primary source.
   Sources repeating the same press release are not independent.
5. **Check details**: numbers (units, denominators, time period), dates (announced vs released),
   names and titles, quotes (exact wording, context).
6. **Resolve conflicts**: when sources disagree, prefer primary, more recent and more
   methodologically transparent; if unresolved, keep both and say so.
7. **Rate each claim**: verified, likely (single credible source), disputed, unverified, or false.
8. **Output** the verified source set with ratings and notes; drop or flag weak claims.

## 7. Best Practices

- Lateral reading: check what others say about a source rather than trusting its own About page.
- Vendor benchmarks and self-reported metrics are claims, not facts; label them.
- Keep the evidence trail (URL + location) for every verified claim.

## 8. Common Mistakes

- Counting syndicated copies as independent confirmation.
- Verifying that a claim was said, not that it is true.
- Silently dropping contradictory evidence.
- Using a statistic without its date, sample or definition.

## 9. Expected Outputs

`verified-sources`: claims table (claim, rating, supporting sources, notes on caveats or
conflicts) and the filtered source list.

## 10. Quality Checklist

- [ ] Every key claim was traced to a primary source or corroborated independently.
- [ ] Each claim has a rating (verified/likely/disputed/unverified/false).
- [ ] Numbers carry units, period and source; quotes are exact and in context.
- [ ] Conflicts between sources are recorded, not hidden.
- [ ] Self-interested sources are labelled as such.

## 11. Examples

**Request:** "Verify the sources for our AI agents research."

**Correct execution:** A blog says a framework "cut costs 70%": the original vendor post says
"up to 70% on one internal benchmark" → rated "likely, vendor claim, narrow scope". A release
date differs between two articles → the official changelog resolves it. Two press articles
trace to one press release → counted as one source.

**Incorrect execution:** Marking every source "reliable" because it is from a known website.

## 12. References

- SIFT method (Caulfield): https://hapgood.us/2019/06/19/sift-the-four-moves/
- Stanford History Education Group, lateral reading research: https://cor.stanford.edu/
- International Fact-Checking Network code of principles: https://www.ifcncodeofprinciples.poynter.org/
