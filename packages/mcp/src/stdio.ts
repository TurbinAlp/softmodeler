import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createMcpServer } from "./server.js";

/** Local MCP server over stdio — point an AI client's MCP config at this binary. */
async function main() {
  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // stderr so we don't corrupt the stdio JSON-RPC stream
  console.error("[softmodeler-mcp] stdio server ready");
}

main().catch((err) => {
  console.error("[softmodeler-mcp] fatal:", err);
  process.exit(1);
});
