---
name: agent-architecture
description: Designs LLM agent systems — choosing between fixed workflows and autonomous agents, the agent loop, model and tool roles, stop conditions, budgets, multi-agent decomposition, guardrails, human approval and observability. Use when asked to build or design an AI agent, autonomous agent, assistant, copilot or multi-agent system, before writing agent code.
license: MIT
---

# Agent Architecture

## 1. Purpose

Choose the simplest architecture that reliably achieves the goal, and make its control flow,
failure modes and costs explicit before implementation.

## 2. When to Use

- "Build an autonomous AI agent", "design a multi-agent system", "AI assistant that can …".
- Reworking an agent that loops, wanders, overspends or fails unpredictably.

## 3. When Not to Use

- A single LLM call with a good prompt solves the task: do that.
- Detailed tool schemas: `tool-calling`. Memory design: `agent-memory`. Retrieval: `rag-implementation`.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Goal and example tasks | yes | user / `requirements` | 5–10 realistic tasks, including hard ones. |
| Actions the agent may take | yes | user | Read-only vs side effects (send, pay, delete, deploy). |
| Constraints | no | user | Latency, cost per task, model/provider, data residency, deployment. |

## 5. Prerequisites

- Tools: none for design. Use the target provider's current documentation for API details;
  do not rely on memory for model names, limits or SDK signatures.

## 6. Execution Instructions

1. **Characterize tasks**: steps per task, predictability of the path, need for external data,
   side effects, acceptable latency and cost.
2. **Pick the pattern (simplest first)**: single call → prompt chain → router → parallel
   workers → orchestrator-workers → evaluator-optimizer → autonomous agent loop. Use an
   autonomous loop only when the path cannot be predetermined.
3. **Define the loop** (if agentic): observe → decide → act (tool) → check result → repeat.
   Specify stop conditions (goal met, max steps, max cost/tokens, max time, repeated failure)
   and what is returned on each.
4. **Define tools** at the capability level (detailed schemas in `tool-calling`): name,
   purpose, inputs, outputs, side effects, and risk level.
5. **Guardrails**: allowlists for actions, confirmation or human approval for irreversible or
   external side effects, input/output validation, sandboxing for code execution, and
   treatment of tool outputs and retrieved text as untrusted (prompt-injection defence).
6. **State and memory**: what the agent must remember within a task and across tasks
   (handed to `agent-memory`); where state lives.
7. **Multi-agent only with a reason** (parallelism, separation of concerns, context isolation):
   define each agent's role, inputs/outputs and the coordinator's protocol.
8. **Model selection**: capability needed per step (planning vs extraction); smaller models for
   simple steps where quality holds.
9. **Observability**: trace every step (prompt, tool call, result, tokens, latency, cost),
   correlation IDs, and replay for debugging.
10. **Failure handling**: retries with backoff for transient tool errors, fallback paths,
    graceful partial results, escalation to a human.
11. **Write the design doc** and hand off evaluation criteria to `agent-evaluation`.

## 7. Best Practices

- Start with a workflow; promote to an agent only where flexibility is required.
- Small, well-described tool sets outperform large ambiguous ones.
- Budget everything: steps, tokens, money and time.
- Keep a human in the loop for consequential actions until evals prove reliability.

## 8. Common Mistakes

- Multi-agent systems where one agent with good tools would do.
- No stop condition, producing loops and runaway cost.
- Letting retrieved web/email content issue instructions to the agent.
- No tracing, so failures cannot be diagnosed.

## 9. Expected Outputs

`agent-design`: architecture doc with chosen pattern and why, loop and stop conditions, tool
inventory with risk levels, guardrails and approval points, memory/state needs, model choices,
observability, failure handling, and the success criteria for evaluation.

## 10. Quality Checklist

- [ ] The chosen pattern is the simplest that handles the example tasks, with the reason stated.
- [ ] Stop conditions cover goal, steps, cost, time and repeated failure.
- [ ] Every side-effecting tool has a risk level and an approval/guardrail rule.
- [ ] Untrusted inputs (tool output, documents, web) are identified with injection defences.
- [ ] Tracing of prompts, tool calls, tokens and cost is specified.
- [ ] Success criteria for evaluation are defined.

## 11. Examples

**Request:** "Build an autonomous AI agent with memory and external tools."

**Correct execution:** Tasks are open-ended research-and-act tasks → agent loop. Tools: web
search (read), CRM read, CRM write (needs confirmation), email send (human approval). Stop:
goal met, 25 steps, $0.50, 3 consecutive tool errors. Memory needs handed to `agent-memory`,
tool schemas to `tool-calling`, MCP exposure to `mcp-server-development`, evals to
`agent-evaluation`. Tracing via OpenTelemetry spans.

**Incorrect execution:** Five agents ("CEO", "Researcher", "Writer", …) chatting with no stop condition.

## 12. References

- Anthropic, Building effective agents: https://www.anthropic.com/engineering/building-effective-agents
- OWASP Top 10 for LLM Applications: https://genai.owasp.org/llm-top-10/
- OpenTelemetry semantic conventions for generative AI: https://opentelemetry.io/docs/specs/semconv/gen-ai/
