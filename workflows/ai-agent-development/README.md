# AI agent development

Agents and LLM applications with tools, memory, retrieval and evaluation.

## Triggers

Matched by `skillsvilla plan` (see [routing rules](../../core/skillsvilla-orchestrator/references/routing-rules.md)):

- `build|create|make|develop|design|implement + agent|ai assistant|assistant|chatbot|copilot|multi-agent|llm app`
- `mcp server`
- `rag + build|create|implement|develop`

Suppresses: [full-stack-application](../full-stack-application/README.md), [website-development](../website-development/README.md), [ui-design](../ui-design/README.md) (when both match, this one wins).

## Phases

### Architecture

| Skill | Included | Why |
|---|---|---|
| [agent-architecture](../../skills/ai-agents/agent-architecture/SKILL.md) | always | Choose the simplest viable agent pattern, loop, budgets and guardrails. |

### Capabilities

| Skill | Included | Why |
|---|---|---|
| [tool-calling](../../skills/ai-agents/tool-calling/SKILL.md) | if the request mentions: "tool", "tools", "api", "function calling", "actions", "integration", "external" | The agent acts through tools. |
| [agent-memory](../../skills/ai-agents/agent-memory/SKILL.md) | if the request mentions: "memory", "remember", "persistent", "long-term", "context", "history" | Memory across steps or sessions. |
| [rag-implementation](../../skills/ai-agents/rag-implementation/SKILL.md) | if the request mentions: "rag", "retrieval", "knowledge base", "documents", "docs", "pdf", "semantic search" | Grounded answers from documents. |
| [mcp-server-development](../../skills/ai-agents/mcp-server-development/SKILL.md) | if the request mentions: "mcp", "model context protocol", "external tools", "external systems", "integrations" | Expose tools through the Model Context Protocol for interoperability. |

### Validation

| Skill | Included | Why |
|---|---|---|
| [agent-evaluation](../../skills/ai-agents/agent-evaluation/SKILL.md) | always | Agents need evals before anyone can trust changes. |
| [security-review](../../skills/security/security-review/SKILL.md) | if the request mentions: "payment", "send email", "production", "customer data", "personal data", "financial" | Agents with side effects or sensitive data need a security review. |

## Execution

Phases run in order. Within a phase, skills are ordered by their input/output handoffs; skills with no dependency on each other may run in parallel if the host supports it. Try it:

```bash
node bin/skillsvilla.mjs plan "<your request>"
```
