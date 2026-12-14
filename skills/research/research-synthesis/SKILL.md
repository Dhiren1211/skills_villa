---
name: research-synthesis
description: Synthesizes verified sources into a clear, cited research report — themes, evidence-weighted findings, confidence levels, comparisons, implications and open questions — tailored to the reader's decision. Use when writing a research report, briefing, literature review, landscape or state-of-the-art summary from gathered sources.
license: MIT
---

# Research Synthesis

## 1. Purpose

Turn a pile of verified evidence into understanding: what is known, how confident we are, what
it means for the reader, and what remains uncertain.

## 2. When to Use

- After sources are gathered and verified (`web-discovery`, `source-verification`).
- "Write up the research", "summarize the findings", "briefing on X", "state of the art".

## 3. When Not to Use

- Persuasive marketing content: `copywriting` or `seo-content`.
- A single-fact answer: answer directly with the citation.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Verified sources and claims | yes | `verified-sources` | Unverified claims must stay labelled. |
| Purpose, audience, format | yes | `research-plan` / user | |

## 5. Prerequisites

- Tools: none beyond writing. Skills that should run first: `source-verification`.

## 6. Execution Instructions

1. **Re-read the purpose and questions.** The report answers them, in priority order.
2. **Cluster findings into themes** across sources (not source-by-source summaries).
3. **Weigh evidence per theme**: agreement, strength of sources, recency; assign confidence
   (high / medium / low) with a one-line reason.
4. **Write the executive summary first**: 3–6 bullet findings that answer the questions, each
   with confidence. Lead with what matters for the reader's decision.
5. **Write themed sections**: claim → evidence (cited) → caveats. Use tables for comparisons
   and timelines for developments; include dates for everything time-sensitive.
6. **Separate layers explicitly**: facts (cited), interpretation (marked as analysis), and
   recommendations (if requested).
7. **Open questions and limitations**: what could not be verified, where sources were thin or
   biased, and what would change the conclusions.
8. **Cite every factual claim** inline with source name, date and link; include a reference list.
9. **Edit for the audience**: define jargon, remove filler, check every number against the
   verified-sources table.

## 7. Best Practices

- Synthesis compares and connects; summary of each source in turn is not synthesis.
- State uncertainty plainly; false confidence is worse than a stated gap.
- Name the as-of date of the report prominently.

## 8. Common Mistakes

- Introducing new facts during writing that were never verified.
- Hiding disagreement between sources.
- Burying the answer under background.
- Citations that point to a homepage instead of the specific source.

## 9. Expected Outputs

`research-report`: markdown report with as-of date, executive summary with confidence levels,
themed findings with inline citations, comparison tables/timelines where useful, implications,
open questions/limitations and a reference list.

## 10. Quality Checklist

- [ ] Every research question is answered or explicitly marked unanswered.
- [ ] Every factual claim has an inline citation to a verified source.
- [ ] Findings carry confidence levels with reasons.
- [ ] Facts, interpretation and recommendations are distinguishable.
- [ ] The as-of date and time window are stated.
- [ ] Limitations and open questions are listed.

## 11. Examples

**Request:** "Write up the research on the latest developments in AI agents."

**Correct execution:** As-of date and window stated; summary of five findings (e.g. "Tool
interoperability converged on MCP — high confidence, multiple vendor adoptions with dates");
themed sections; a framework comparison table; limitations: benchmark claims mostly vendor-reported.

**Incorrect execution:** Fifteen paragraphs, one per article, with no conclusions or dates.

## 12. References

- Barbara Minto, The Pyramid Principle (answer first structure): https://www.barbaraminto.com/
- APA Style, reference examples: https://apastyle.apa.org/style-grammar-guidelines/references/examples
