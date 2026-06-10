import { createServer } from "node:http";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createMcpServer } from "./server.js";

/**
 * Remote MCP server over Streamable HTTP (stateless: a fresh server+transport
 * per request). Give the URL (e.g. http://host:8788/mcp) to any remote-MCP AI
 * client. Optional bearer auth via SOFTMODELER_MCP_KEY.
 */
const PORT = Number(process.env.MCP_PORT ?? 8788);
const MCP_KEY = process.env.SOFTMODELER_MCP_KEY;

const httpServer = createServer((req, res) => {
  if (!req.url || new URL(req.url, "http://x").pathname !== "/mcp") {
    res.writeHead(404).end();
    return;
  }
  if (MCP_KEY && req.headers.authorization !== `Bearer ${MCP_KEY}`) {
    res.writeHead(401, { "Content-Type": "application/json" }).end(JSON.stringify({ error: "unauthorized" }));
    return;
  }
  if (req.method !== "POST") {
    res.writeHead(405, { Allow: "POST" }).end();
    return;
  }

  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", async () => {
    const server = createMcpServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on("close", () => {
      void transport.close();
      void server.close();
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, raw ? JSON.parse(raw) : undefined);
    } catch (err) {
      console.error("[softmodeler-mcp:http] error:", err);
      if (!res.headersSent) res.writeHead(500).end();
    }
  });
});

httpServer.listen(PORT, () => {
  console.error(`[softmodeler-mcp] HTTP (Streamable) listening on http://localhost:${PORT}/mcp`);
});
