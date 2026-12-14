---
name: research-planning
description: Turns a research request into a plan — precise questions, scope, time window, inclusion criteria, source strategy and the shape of the final report — before any searching starts. Use when asked to research, investigate, look into or deep-dive a topic, including "latest developments in X", market or technology landscapes, and literature reviews.
license: MIT
---

# Research Planning

## 1. Purpose

Prevent unfocused research. A short plan decides what "done" means, which sources count, and
what the reader needs, so discovery and synthesis stay on target.

## 2. When to Use

- "Research the latest developments in AI agents", "investigate X", "deep dive on Y".
- Landscape, competitor, technology or literature reviews.
- Any research expected to take more than a couple of searches.

## 3. When Not to Use

- A single factual lookup ("what year was X released?"): just look it up and cite it.
- Customer/audience research for marketing: `audience-research`.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Topic and purpose | yes | user | Why they need it changes what matters (decision, learning, publication). |
| Audience and depth | no | user | Default: an informed professional; 1–3 page report. |
| Time window | no | user | "Latest" defaults to the last 6–12 months; state the date used. |

## 5. Prerequisites

- Tools: none for planning. Discovery needs web search or a browser (`web-discovery`).
- Know today's date; "latest" is relative to it.

## 6. Execution Instructions

1. **Restate the purpose** in one sentence: who will use the research and for what decision.
2. **Write 3–6 research questions** that are specific and answerable ("Which agent frameworks
   added native memory between <dates>, and how do they implement it?"), ordered by importance.
3. **Set scope**: time window with explicit dates, geography, sub-topics in and out of scope.
4. **Define source strategy**: source types per question (primary: papers, official
   announcements, documentation, filings, datasets; secondary: reputable journalism, analyst
   reports), sources to avoid (content farms, unsourced aggregators), and how many independent
   sources a key claim needs (default: 2, or 1 primary).
5. **List search angles**: key terms, synonyms, entities (companies, labs, people, standards) and
   venues (arXiv, conference proceedings, official blogs, changelogs, standards bodies).
6. **Define the deliverable**: report sections, length, citation style, whether to include a
   comparison table or timeline, and confidence labelling.
7. **Set a stopping rule**: when each question has adequately sourced answers or a documented
   reason it cannot be answered.
8. **Share the plan briefly** with the user if the request was ambiguous; otherwise proceed.

## 7. Best Practices

- Narrow beats broad: "developments in agent memory and tool use" is researchable;
  "everything about AI" is not.
- Anchor "latest" to concrete dates in the plan and the report.
- Include at least one question that could disconfirm the user's assumption.

## 8. Common Mistakes

- Starting to search before knowing what the reader needs.
- Vague questions that cannot be marked answered.
- No time window, so old material is presented as new.

## 9. Expected Outputs

`research-plan`: purpose, research questions, scope with dates, source strategy, search
angles, report outline and stopping rule (short markdown).

## 10. Quality Checklist

- [ ] Purpose and audience are stated.
- [ ] 3–6 specific, answerable research questions are listed.
- [ ] The time window uses explicit dates.
- [ ] Source types and the corroboration rule are defined.
- [ ] The report outline and stopping rule are defined.

## 11. Examples

**Request:** "Research the latest developments in AI agents."

**Correct execution:** Purpose: brief for an engineering lead choosing an agent stack. Window:
last 6 months with dates. Questions: major framework releases; advances in tool use and MCP
adoption; memory approaches; evaluation benchmarks and results; notable failures or safety
issues. Sources: official changelogs, papers, standards docs, reputable tech press. Outline:
summary, five themed sections, comparison table, open questions.

**Incorrect execution:** Immediately searching "AI agents news" and summarizing the first page.

## 12. References

- Cochrane Handbook, defining review questions (rigorous review scoping): https://training.cochrane.org/handbook/current/chapter-02
