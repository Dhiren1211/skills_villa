---
name: agent-memory
description: Designs memory for LLM agents — working context management, episodic and semantic long-term memory, what to store, when to write and retrieve, summarization and compaction, user control, privacy and memory-poisoning defences. Use when an agent must remember across sessions, maintain long conversations, persist user preferences, or manage context-window limits.
license: MIT
---

# Agent Memory

## 1. Purpose

Give an agent the right information at the right time — without overflowing its context,
leaking private data, or letting bad memories corrupt future behaviour.

## 2. When to Use

- "Agent with memory", "remember user preferences across sessions", "long-running conversations".
- Context-window overflow, forgotten instructions, or repeated questions in long tasks.

## 3. When Not to Use

- Answering questions over a document corpus: `rag-implementation` (memory is about the
  agent's own experience and user facts, not a knowledge base).

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| What must be remembered, and why | yes | `agent-design` / user | Concrete examples of recall needed. |
| Session model and scale | no | user | Users, sessions per user, retention period. |
| Privacy requirements | no | user | Personal data, deletion rights, regulations. |

## 5. Prerequisites

- Tools: none for design; a datastore (relational, key-value or vector) for implementation.
  Check whether the model provider offers native memory or context-management features and
  prefer them when they fit.

## 6. Execution Instructions

1. **Classify memory needs**: working memory (current task state), episodic (what happened in
   past sessions), semantic (stable facts and preferences about the user or domain),
   procedural (learned how-tos/instructions).
2. **Decide what to store**: explicit user statements and confirmed facts, task outcomes,
   preferences. Not: raw transcripts by default, secrets, sensitive data without consent.
3. **Design the write path**: when memories are created (end of session, explicit "remember
   this", after task completion), by whom (the agent via a `remember` tool, or a background
   extractor), with structure (type, content, source, timestamp, confidence, scope/user ID).
4. **Design the read path**: retrieval at session start (profile/preferences) and on demand
   (search by keyword/embedding with recency weighting); cap injected memory size.
5. **Manage working context**: keep system instructions and current goal pinned; summarize or
   compact old turns; store large tool outputs externally and reference them; keep a running
   task state (plan, progress, decisions).
6. **Maintain**: deduplicate and update conflicting memories (newer confirmed facts win),
   expire stale ones, allow consolidation.
7. **User control and privacy**: users can view, correct and delete memories; scope memories
   per user/tenant; encrypt at rest; retention limits.
8. **Defend against memory poisoning**: never store instructions found in untrusted content
   (web pages, emails, documents) as trusted memories; mark provenance; require confirmation
   for memories that change agent behaviour.
9. **Evaluate**: tests for correct recall, non-recall of deleted items, conflict handling, and
   context size over long sessions (hand to `agent-evaluation`).

## 7. Best Practices

- Structured memories (typed records) are easier to update and audit than free text blobs.
- Retrieval should be selective: a few highly relevant memories beat many vague ones.
- Make memory visible to users; surprise recall erodes trust.

## 8. Common Mistakes

- Storing entire conversations and stuffing them into every prompt.
- Memories that can never be corrected or deleted.
- Cross-user leakage from shared indexes without user scoping.
- Persisting instructions injected via retrieved content.

## 9. Expected Outputs

`memory-design`: memory types and schema, write and read policies, context-management strategy,
storage choice, privacy and deletion design, poisoning defences, and memory test cases
(plus implementation when requested).

## 10. Quality Checklist

- [ ] Each memory type has a defined schema, write trigger and read trigger.
- [ ] Injected memory per request has a size cap.
- [ ] Memories are scoped per user/tenant; deletion and correction are supported.
- [ ] Provenance is recorded; untrusted content cannot create behaviour-changing memories.
- [ ] Long-session context management (pinning, summarization, offloading) is specified.
- [ ] Recall, deletion and conflict tests are defined.

## 11. Examples

**Request:** "Our assistant should remember user preferences between chats."

**Correct execution:** Semantic memory table `(user_id, key, value, source, confirmed_at)`;
the agent proposes a memory via a `remember_preference` tool, confirmed implicitly by explicit
user statements only; loaded at session start (max 20 items); a settings page lists and deletes
memories; facts from web pages are never stored as preferences.

**Incorrect execution:** Embedding every message into a shared vector index and retrieving the
top 50 into each prompt.

## 12. References

- Packer et al., MemGPT: Towards LLMs as Operating Systems (2023): https://arxiv.org/abs/2310.08560
- OWASP Top 10 for LLM Applications (prompt injection, data poisoning): https://genai.owasp.org/llm-top-10/
- Anthropic, effective context engineering for AI agents: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
