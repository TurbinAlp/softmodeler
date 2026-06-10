import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { apiClient } from "./api-client.js";

const json = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] });

/** Build a SoftModeler MCP server with all tools registered (proxying to the API). */
export function createMcpServer(): McpServer {
  const server = new McpServer({ name: "softmodeler", version: "0.1.0" });

  // ── BPMN logic ──
  server.registerTool(
    "validate_bpmn",
    { description: "Validate BPMN 2.0 XML against the Flowable rule set. Returns validity + issues.", inputSchema: { xml: z.string() } },
    async ({ xml }) => json(await apiClient.validate(xml)),
  );
  server.registerTool(
    "layout_bpmn",
    { description: "Generate diagram-interchange layout (DI) for BPMN XML that lacks it, so it can render. Returns laid-out XML.", inputSchema: { xml: z.string() } },
    async ({ xml }) => json(await apiClient.layout(xml)),
  );
  server.registerTool(
    "inspect_bpmn",
    { description: "Summarize the processes and element counts in a BPMN document.", inputSchema: { xml: z.string() } },
    async ({ xml }) => json(await apiClient.inspect(xml)),
  );
  server.registerTool(
    "generate_process",
    { description: "Generate a minimal Flowable BPMN process skeleton from a name and key.", inputSchema: { name: z.string(), key: z.string(), description: z.string().optional() } },
    async (a) => json(await apiClient.generate(a)),
  );

  // ── Apps & models ──
  server.registerTool(
    "list_apps",
    { description: "List all SoftModeler apps.", inputSchema: {} },
    async () => json(await apiClient.listApps()),
  );
  server.registerTool(
    "create_app",
    { description: "Create a new app.", inputSchema: { name: z.string(), key: z.string(), description: z.string().optional() } },
    async (a) => json(await apiClient.createApp(a)),
  );
  server.registerTool(
    "list_models",
    { description: "List the models in an app.", inputSchema: { appId: z.string() } },
    async ({ appId }) => json(await apiClient.listModels(appId)),
  );
  server.registerTool(
    "create_model",
    {
      description: "Create a model (process/decision/case) in an app. For bpmn, omit xml to get a generated skeleton.",
      inputSchema: {
        appId: z.string(),
        name: z.string(),
        key: z.string(),
        type: z.enum(["bpmn", "dmn", "cmmn"]),
        description: z.string().optional(),
        xml: z.string().optional(),
      },
    },
    async ({ appId, ...b }) => json(await apiClient.createModel(appId, b)),
  );
  server.registerTool(
    "get_model",
    { description: "Get a model (including its XML) by id.", inputSchema: { modelId: z.string() } },
    async ({ modelId }) => json(await apiClient.getModel(modelId)),
  );
  server.registerTool(
    "update_model_xml",
    { description: "Replace a model's BPMN XML.", inputSchema: { modelId: z.string(), xml: z.string() } },
    async ({ modelId, xml }) => json((await apiClient.updateModelXml(modelId, xml)) ?? { ok: true }),
  );

  return server;
}
