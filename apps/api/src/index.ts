import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import * as core from "@softmodeler/core";

const app = new Hono();

app.use("*", cors());

// API-key auth. Only enforced when SOFTMODELER_API_KEY is set (so local dev,
// which leaves it unset, stays open). Set it for remote/shared deployments.
const API_KEY = process.env.SOFTMODELER_API_KEY;
app.use("/api/*", async (c, next) => {
  if (API_KEY && c.req.header("Authorization") !== `Bearer ${API_KEY}`) {
    return c.json({ error: "unauthorized" }, 401);
  }
  await next();
});

app.get("/health", (c) => c.json({ ok: true }));

// ── Apps ──
app.get("/api/apps", (c) => c.json(core.listApps()));

app.post("/api/apps", async (c) => {
  const b = await c.req.json<{ name?: string; key?: string; description?: string }>();
  if (!b.name || !b.key) return c.json({ error: "name and key are required" }, 400);
  return c.json(core.createApp({ name: b.name, key: b.key, description: b.description }), 201);
});

app.get("/api/apps/:id", (c) => {
  const a = core.getApp(c.req.param("id"));
  if (!a) return c.json({ error: "not found" }, 404);
  return c.json({ ...a, models: core.listModels(a.id) });
});

app.patch("/api/apps/:id", async (c) => {
  const b = await c.req.json<{ name?: string }>();
  if (!b.name) return c.json({ error: "name is required" }, 400);
  core.renameApp(c.req.param("id"), b.name);
  return c.json({ ok: true });
});

app.delete("/api/apps/:id", (c) => {
  core.deleteApp(c.req.param("id"));
  return c.json({ ok: true });
});

// ── Models ──
app.get("/api/models", (c) => c.json(core.listAllModels()));
app.get("/api/apps/:id/models", (c) => c.json(core.listModels(c.req.param("id"))));

app.post("/api/apps/:id/models", async (c) => {
  const b = await c.req.json<{ name?: string; key?: string; type?: core.ModelType; description?: string; xml?: string }>();
  if (!b.name || !b.key || !b.type) return c.json({ error: "name, key and type are required" }, 400);
  // ensureRenderable is BPMN-only (dagre layout); never run it on DMN/CMMN XML.
  const xml =
    b.xml !== undefined ? (b.type === "bpmn" ? await core.ensureRenderable(b.xml) : b.xml) : undefined;
  const model = core.createModel(c.req.param("id"), {
    name: b.name,
    key: b.key,
    type: b.type,
    description: b.description,
    xml,
  });
  return c.json(model, 201);
});

app.get("/api/models/:id", (c) => {
  const m = core.getModel(c.req.param("id"));
  if (!m) return c.json({ error: "not found" }, 404);
  return c.json(m);
});

app.put("/api/models/:id/xml", async (c) => {
  const id = c.req.param("id");
  const b = await c.req.json<{ xml?: string }>();
  if (typeof b.xml !== "string") return c.json({ error: "xml is required" }, 400);
  const model = core.getModel(id);
  if (!model) return c.json({ error: "not found" }, 404);
  // Only BPMN gets the dagre auto-layout pass; DMN/CMMN XML is stored verbatim.
  const xml = model.type === "bpmn" ? await core.ensureRenderable(b.xml) : b.xml;
  core.updateModelXml(id, xml);
  return c.json({ ok: true });
});

app.patch("/api/models/:id", async (c) => {
  const b = await c.req.json<{ name?: string }>();
  if (!b.name) return c.json({ error: "name is required" }, 400);
  core.renameModel(c.req.param("id"), b.name);
  return c.json({ ok: true });
});

app.delete("/api/models/:id", (c) => {
  core.deleteModel(c.req.param("id"));
  return c.json({ ok: true });
});

// ── BPMN logic ──
app.post("/api/bpmn/validate", async (c) => {
  const { xml } = await c.req.json<{ xml: string }>();
  return c.json(await core.validateXml(xml));
});
app.post("/api/bpmn/layout", async (c) => {
  const { xml } = await c.req.json<{ xml: string }>();
  return c.json({ xml: await core.layoutBpmn(xml) });
});
app.post("/api/bpmn/inspect", async (c) => {
  const { xml } = await c.req.json<{ xml: string }>();
  return c.json(await core.inspectBpmn(xml));
});
app.post("/api/bpmn/generate", async (c) => {
  const b = await c.req.json<{ name: string; key: string; description?: string }>();
  return c.json({ xml: core.generateProcess(b) });
});

// ── DMN logic ──
app.post("/api/dmn/validate", async (c) => {
  const { xml } = await c.req.json<{ xml: string }>();
  return c.json(await core.validateDmnXml(xml));
});
app.post("/api/dmn/inspect", async (c) => {
  const { xml } = await c.req.json<{ xml: string }>();
  return c.json(await core.inspectDmn(xml));
});
app.post("/api/dmn/generate", async (c) => {
  const b = await c.req.json<{ name: string; key: string; description?: string }>();
  return c.json({ xml: core.generateDecision(b) });
});

app.onError((err, c) => {
  console.error("[api] error:", err);
  return c.json({ error: err instanceof Error ? err.message : "internal error" }, 500);
});

const port = Number(process.env.PORT ?? 8787);
serve({ fetch: app.fetch, port });
console.log(`[api] SoftModeler API listening on http://localhost:${port}`);

export { app };
