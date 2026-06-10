/** Thin client for the SoftModeler HTTP API — the single source of truth. */
const BASE = process.env.SOFTMODELER_API_URL ?? "http://localhost:8787";
const API_KEY = process.env.SOFTMODELER_API_KEY;

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {}),
      ...opts.headers,
    },
  });
  if (!res.ok) throw new Error(`API ${res.status} ${res.statusText} for ${path}`);
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const apiClient = {
  // apps / models
  listApps: () => req("/api/apps"),
  getApp: (id: string) => req(`/api/apps/${id}`),
  createApp: (b: unknown) => req("/api/apps", { method: "POST", body: JSON.stringify(b) }),
  listModels: (appId: string) => req(`/api/apps/${appId}/models`),
  createModel: (appId: string, b: unknown) =>
    req(`/api/apps/${appId}/models`, { method: "POST", body: JSON.stringify(b) }),
  getModel: (id: string) => req(`/api/models/${id}`),
  updateModelXml: (id: string, xml: string) =>
    req(`/api/models/${id}/xml`, { method: "PUT", body: JSON.stringify({ xml }) }),
  // bpmn logic
  validate: (xml: string) => req("/api/bpmn/validate", { method: "POST", body: JSON.stringify({ xml }) }),
  layout: (xml: string) => req("/api/bpmn/layout", { method: "POST", body: JSON.stringify({ xml }) }),
  inspect: (xml: string) => req("/api/bpmn/inspect", { method: "POST", body: JSON.stringify({ xml }) }),
  generate: (b: unknown) => req("/api/bpmn/generate", { method: "POST", body: JSON.stringify(b) }),
};
