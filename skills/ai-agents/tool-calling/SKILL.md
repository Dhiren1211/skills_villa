---
name: tool-calling
description: Designs and implements tools for LLM function calling — precise names, descriptions and JSON Schemas, result formats, error handling, retries, timeouts and confirmation gates for dangerous actions. Use when giving an agent or LLM external tools, defining function-calling schemas, integrating APIs as tools, or when a model calls tools wrongly.
license: MIT
---

# Tool Calling

## 1. Purpose

Give models tools they can choose and call correctly on the first try, with results they can
act on, and with side effects that stay under control.

## 2. When to Use

- Adding tools/functions to an LLM app or agent.
- "The model keeps calling the wrong tool / passing bad arguments."
- Wrapping an API so an agent can use it.

## 3. When Not to Use

- Exposing tools to many agent hosts over a standard protocol: also use `mcp-server-development`.
- Deciding the overall agent architecture: `agent-architecture`.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Capabilities the model needs | yes | `agent-design` / user | |
| Underlying APIs or functions | yes | project / docs | |
| Provider/SDK | yes | project | Check its current docs for the tool-definition format. |

## 5. Prerequisites

- Tools: code editing and a shell to run the tool loop against the real provider or a test harness.

## 6. Execution Instructions

1. **Design the tool set**: one tool per distinct user-meaningful action; merge tools the model
   would confuse; split tools that do unrelated things. Keep the set small.
2. **Name** tools with clear verb_noun names (`search_orders`, `refund_payment`).
3. **Describe** each tool like documentation for a new colleague: what it does, when to use it
   and when not, what it returns, side effects, and limits. Include an example.
4. **Schema**: JSON Schema with typed properties, `required` fields, enums for closed sets,
   formats and ranges, descriptions per parameter, `additionalProperties: false`. Prefer
   semantic inputs (customer email) over internal IDs the model cannot know.
5. **Results**: return concise, structured, model-readable results (only needed fields), with
   stable identifiers for follow-up calls; paginate or truncate large results with a note.
6. **Errors**: return actionable error messages to the model ("date must be YYYY-MM-DD; got
   12/05") rather than stack traces; distinguish retryable from permanent errors.
7. **Reliability**: timeouts on every call, retries with backoff for idempotent operations,
   idempotency keys for writes.
8. **Safety**: validate arguments server-side (never trust model-provided IDs or amounts
   blindly), enforce the end user's permissions, require confirmation for destructive/external
   actions, and treat tool outputs as untrusted data when fed back to the model.
9. **Test**: run realistic prompts and check the model selects the right tool with valid
   arguments; include ambiguous prompts and prompts that should call no tool. Iterate on
   descriptions first.

## 7. Best Practices

- The description is the interface: most tool-use failures are fixed by better descriptions.
- Fewer parameters → fewer errors; provide sensible defaults.
- Make dangerous operations explicit and separate (`delete_project` is its own tool).
- Log every call with arguments, result size, latency and errors.

## 8. Common Mistakes

- Vague descriptions ("handles orders"), overlapping tools, untyped string parameters.
- Dumping entire API responses into the context.
- Executing model-supplied SQL/shell without sandboxing or allowlists.
- Silent failures returning empty results.

## 9. Expected Outputs

`tool-definitions`: tool schemas and descriptions in the provider's format, the implementation
of each handler with validation, timeouts, error handling and permission checks, and a test log
of tool selection on realistic prompts.

## 10. Quality Checklist

- [ ] Each tool has a verb_noun name, a when-to-use description and per-parameter descriptions.
- [ ] Schemas declare types, required fields, enums and disallow unknown properties.
- [ ] Results are concise and structured; large outputs are paginated or truncated with a note.
- [ ] Errors returned to the model are actionable; timeouts and retries are implemented.
- [ ] Destructive or external actions require confirmation and enforce user permissions.
- [ ] Tool selection was tested on realistic and negative prompts.

## 11. Examples

**Request:** "Give our support agent tools to look up orders and issue refunds."

**Correct execution:** `find_orders(customer_email, status?)` returning ≤ 10 summarized orders;
`refund_order(order_id, amount_cents, reason)` with server-side check that the amount ≤ paid,
the user's permission, an idempotency key, and a confirmation step. Tested on 20 prompts
including "refund everything" (asks for confirmation) and a greeting (no tool call).

**Incorrect execution:** One `call_api(endpoint, body)` tool giving the model raw API access.

## 12. References

- Anthropic, tool use documentation: https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview
- OpenAI, function calling guide: https://platform.openai.com/docs/guides/function-calling
- JSON Schema reference: https://json-schema.org/understanding-json-schema/
