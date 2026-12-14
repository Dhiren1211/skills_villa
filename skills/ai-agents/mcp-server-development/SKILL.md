---
name: mcp-server-development
description: Builds Model Context Protocol (MCP) servers that expose tools, resources and prompts to AI agents — SDK choice, stdio versus streamable HTTP transport, schemas, authorization, least privilege and testing with the MCP Inspector. Use when asked to build an MCP server, connect an agent to an external system through MCP, or package external tools for Claude, Codex, Cursor or other MCP clients.
license: MIT
---

# MCP Server Development

## 1. Purpose

Expose a system's capabilities to any MCP-compatible agent through a small, safe, well-described
server that works the same across clients.

## 2. When to Use

- "Build an MCP server for our API / database / files".
- An agent needs external tools usable from several hosts (Claude Code, Codex, Cursor, IDEs).

## 3. When Not to Use

- Tools used only inside one application's own LLM calls: define them directly (`tool-calling`).
- Read-only access to a few static documents: simpler to provide files.

## 4. Required Inputs

| Input | Required | Source | Notes |
|---|---|---|---|
| Capabilities to expose | yes | `tool-definitions` / user | |
| Target clients and deployment | yes | user | Local (stdio) vs remote (streamable HTTP). |
| Auth model of the underlying system | yes | user / docs | |

## 5. Prerequisites

- Tools: a shell; the official MCP SDK for the chosen language (TypeScript or Python are the
  most mature); Node.js for the MCP Inspector.
- Read the current MCP specification and SDK README before coding; the protocol evolves.

## 6. Execution Instructions

1. **Choose primitives**: tools for actions (model-invoked), resources for readable context
   (application-controlled), prompts for user-invoked templates. Most servers start with tools.
2. **Choose transport**: stdio for local, single-user servers launched by the client;
   streamable HTTP for remote/shared servers.
3. **Scaffold** with the official SDK; declare server name and version.
4. **Define tools** following `tool-calling` rules: clear names, descriptions, input schemas
   (and output schemas where supported), concise results, actionable errors. Set tool
   annotations (e.g. read-only, destructive) where the SDK supports them.
5. **Implement handlers** with validation, timeouts, pagination and permission checks; never
   execute arbitrary input as code or SQL without strict allowlists.
6. **Security**: least-privilege credentials from environment variables; for HTTP servers,
   implement authorization per the spec (OAuth-based), validate `Origin`, bind local servers to
   localhost, and never pass client tokens through to downstream APIs unvalidated. Log to
   stderr (stdout is the protocol channel for stdio servers).
7. **Test with the MCP Inspector** (`npx @modelcontextprotocol/inspector <command>`): list
   tools, call each with valid and invalid input, check errors and output size.
8. **Test in a real client**: register the server in one client's configuration and run
   realistic prompts end to end.
9. **Document**: install/run command, required environment variables, tool list with side
   effects, and client configuration snippets.

## 7. Best Practices

- Keep servers focused (one system per server) and tool sets small.
- Version the server; avoid breaking tool names and schemas.
- Prefer read-only tools by default; make write tools explicit.

## 8. Common Mistakes

- Printing logs to stdout in a stdio server, corrupting the protocol stream.
- Exposing a generic "run query" or "execute command" tool.
- Remote servers without authentication, or bound to 0.0.0.0 during local development.
- Returning huge payloads that flood the client's context.

## 9. Expected Outputs

`mcp-server`: server source with tools/resources/prompts, configuration via environment
variables, README with run and client-registration instructions, and an Inspector test log.

## 10. Quality Checklist

- [ ] Server starts and lists its tools in the MCP Inspector.
- [ ] Every tool was called with valid and invalid input; errors are actionable.
- [ ] Credentials come from environment variables with least privilege.
- [ ] stdio servers log only to stderr; HTTP servers authenticate and validate Origin.
- [ ] Destructive tools are separate, annotated and permission-checked.
- [ ] README documents install, environment variables and client configuration.

## 11. Examples

**Request:** "Build an MCP server so our agent can query our Postgres analytics DB."

**Correct execution:** Python SDK, stdio transport. Tools: `list_tables`, `describe_table`,
`run_readonly_query` (SELECT-only via a read-only database role, statement timeout, row limit
200). Connection string from `ANALYTICS_DB_URL`. Inspector tests including a `DELETE` attempt
(rejected). README with Claude Code and Cursor config snippets.

**Incorrect execution:** An `execute_sql` tool using the admin connection.

## 12. References

- Model Context Protocol specification: https://modelcontextprotocol.io/specification
- MCP documentation and SDKs: https://modelcontextprotocol.io/docs
- MCP Inspector: https://github.com/modelcontextprotocol/inspector
