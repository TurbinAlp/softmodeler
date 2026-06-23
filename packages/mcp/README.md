# @softflow/mcp

A Model Context Protocol (MCP) server that lets any MCP-capable AI client work
with Softflow: author/validate/lay-out BPMN and manage apps & models. All
tools proxy to the Softflow HTTP API (`@softflow/api`), which is backed by
SQLite — so the AI and the browser app share one store.

## Tools

| Tool | Purpose |
|------|---------|
| `validate_bpmn` | Validate BPMN 2.0 XML (Flowable rules) → validity + issues |
| `layout_bpmn` | Add diagram-interchange layout to BPMN that lacks it → renderable XML |
| `inspect_bpmn` | Summarize processes / element counts |
| `generate_process` | Generate a Flowable BPMN process skeleton from name/key |
| `list_apps` / `create_app` | List / create apps |
| `list_models` / `create_model` | List / create models in an app |
| `get_model` / `update_model_xml` | Read / replace a model's XML |

## Prerequisites

The API must be running (it owns the SQLite store):

```bash
pnpm --filter @softflow/api dev      # http://localhost:8787
```

## Local use (stdio)

Point your AI client's MCP config at the built binary. Example (Claude Desktop /
Cursor / Claude Code `mcp` config):

```json
{
  "mcpServers": {
    "softflow": {
      "command": "node",
      "args": ["/abs/path/softflow/packages/mcp/dist/stdio.js"],
      "env": { "SOFTFLOW_API_URL": "http://localhost:8787" }
    }
  }
}
```

Build first with `pnpm --filter @softflow/mcp build`.

## Remote use (HTTP)

Run the Streamable-HTTP server and give any remote-MCP client the URL:

```bash
SOFTFLOW_API_URL=http://localhost:8787 \
SOFTFLOW_MCP_KEY=secret \
pnpm --filter @softflow/mcp start:http   # http://localhost:8788/mcp
```

Clients send `Authorization: Bearer secret` when `SOFTFLOW_MCP_KEY` is set.

## Environment

| Var | Default | Used by |
|-----|---------|---------|
| `SOFTFLOW_API_URL` | `http://localhost:8787` | stdio + http (which API to call) |
| `SOFTFLOW_API_KEY` | — | sent as Bearer to the API if set |
| `SOFTFLOW_MCP_KEY` | — | required bearer for the remote HTTP server |
| `MCP_PORT` | `8788` | remote HTTP port |

The API itself enforces `SOFTFLOW_API_KEY` only when set, so local dev stays open.
