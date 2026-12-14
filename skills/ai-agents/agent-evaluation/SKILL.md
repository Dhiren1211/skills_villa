---
name: agent-evaluation
description: Builds evaluation suites for LLM agents and AI features — success criteria, datasets from real tasks and edge cases, code-based and LLM-as-judge graders, trajectory and tool-use checks, cost/latency metrics and regression tracking. Use when asked to evaluate, benchmark or test an AI agent, build evals, measure quality, or before changing models or prompts in production.
license: MIT
---

# Agent Evaluation

## 1. Purpose

Replace "it seemed to work in the demo" with repeatable measurements, so changes to prompts,
models or tools can be judged by evidence.

## 2. When to Use

- Building any agent or LLM feature that will be iterated on.
- "Evaluate the agent", "build an eval suite", "is the new model better?".
- Before swapping models, prompts or tools in production.

## 3. When Not to Use

- Deterministic code without LLM behaviour: `testing-strategy`.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Task definition and success criteria | yes | `agent-design` / user | |
| Real or realistic task examples | yes | user / logs | Production traces are the best source. |
| Tools and memory design | no | `tool-definitions`, `memory-design` | Enables trajectory checks. |

## 5. Prerequisites

- Tools: ability to run the agent programmatically, store results and compute metrics.
  An eval framework is optional; a script plus a results file is enough to start.

## 6. Execution Instructions

1. **Define success** per task type in observable terms (correct final answer, correct action
   taken, no forbidden action, within N steps/cost).
2. **Build the dataset**: 20–50 cases to start, drawn from real usage, covering common cases,
   hard cases, edge cases, adversarial inputs (prompt injection in tool results, harmful
   requests) and cases where the right action is to refuse or ask.
3. **Choose graders per criterion**: exact/programmatic checks first (JSON valid, right tool
   called, database state correct); LLM-as-judge with a rubric only for qualities code cannot
   check; human review for calibration.
4. **Calibrate LLM judges**: compare judge scores with human labels on a sample; refine rubric
   until agreement is acceptable; use pairwise comparisons for subjective quality.
5. **Check trajectories**: tool choice, argument validity, unnecessary steps, loops, and safety
   (no unapproved side effects).
6. **Track operational metrics**: cost, tokens, latency, step count, error rate per case.
7. **Run multiple trials** for non-deterministic systems and report variance, not a single run.
8. **Report** a scorecard per version: pass rate per category, regressions, cost/latency, and
   examples of failures.
9. **Automate**: run the suite on every prompt/model/tool change; block releases on
   regressions in critical categories; add every production failure as a new case.

## 7. Best Practices

- Start small and real; grow the dataset from failures.
- Grade outcomes (state of the world) over wording.
- Keep a held-out set to avoid overfitting prompts to the eval.
- Version datasets, prompts and graders together.

## 8. Common Mistakes

- Evaluating only on the examples used to write the prompt.
- Unvalidated LLM judges that reward verbosity.
- Single-run comparisons of stochastic systems.
- Ignoring cost and latency until production.

## 9. Expected Outputs

`eval-suite`: dataset files, grader code/rubrics, runner script, baseline scorecard
(quality, safety, cost, latency, variance) and instructions to run it in CI.

## 10. Quality Checklist

- [ ] Success criteria are observable and written per task type.
- [ ] The dataset includes real, edge, adversarial and should-refuse cases.
- [ ] Programmatic graders are used wherever possible; LLM judges are calibrated against humans.
- [ ] Trajectories (tool use, steps, side effects) are checked, not only final answers.
- [ ] Results report multiple trials with variance, plus cost and latency.
- [ ] The suite can be re-run with one command and a baseline is recorded.

## 11. Examples

**Request:** "Evaluate our support agent before we switch models."

**Correct execution:** 40 cases from tickets (refunds, policy questions, angry customers,
injection inside an order note). Graders: refund tool called with correct amount (code),
policy answer matches knowledge base (LLM judge calibrated on 15 human labels), no refund over
limit without approval (code). 5 trials per model; scorecard shows new model +6% pass rate,
-30% cost, one regression on injection cases → blocked until fixed.

**Incorrect execution:** Asking both models five questions and picking the nicer answers.

## 12. References

- Anthropic, define success criteria and build evaluations: https://docs.anthropic.com/en/docs/test-and-evaluate/develop-tests
- OpenAI, evaluation best practices: https://platform.openai.com/docs/guides/evaluation-best-practices
- Zheng et al., Judging LLM-as-a-Judge (2023): https://arxiv.org/abs/2306.05685
