/**
 * HTTP client for the SoftModeler API (apps/api). Replaces the old IndexedDB
 * persistence so the browser app and MCP/AI share one SQLite-backed store.
 */
export type ModelType = "bpmn" | "dmn" | "cmmn";

export interface AppSummary {
  id: string;
  name: string;
  key: string;
  description: string | null;
  createdAt: number;
  updatedAt: number;
  modelCount: number;
}

export interface AppRecord {
  id: string;
  name: string;
  key: string;
  description: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface ModelRecord {
  id: string;
  appId: string;
  name: string;
  key: string;
  type: ModelType;
  description: string | null;
  xml: string;
  createdAt: number;
  updatedAt: number;
}

export interface AppDetail extends AppRecord {
  models: ModelRecord[];
}

export interface ModelWithApp extends ModelRecord {
  appName: string;
}

const BASE =
  (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_URL ??
  "http://localhost:8787";

const API_KEY = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_API_KEY;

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

export const api = {
  listApps: () => req<AppSummary[]>("/api/apps"),
  getApp: (id: string) => req<AppDetail>(`/api/apps/${id}`),
  createApp: (b: { name: string; key: string; description?: string }) =>
    req<AppRecord>("/api/apps", { method: "POST", body: JSON.stringify(b) }),
  deleteApp: (id: string) => req<void>(`/api/apps/${id}`, { method: "DELETE" }),
  renameApp: (id: string, name: string) =>
    req<void>(`/api/apps/${id}`, { method: "PATCH", body: JSON.stringify({ name }) }),

  listAllModels: () => req<ModelWithApp[]>("/api/models"),
  createModel: (
    appId: string,
    b: { name: string; key: string; type: ModelType; description?: string; xml?: string },
  ) => req<ModelRecord>(`/api/apps/${appId}/models`, { method: "POST", body: JSON.stringify(b) }),
  getModel: (id: string) => req<ModelRecord>(`/api/models/${id}`),
  updateModelXml: (id: string, xml: string) =>
    req<void>(`/api/models/${id}/xml`, { method: "PUT", body: JSON.stringify({ xml }) }),
  renameModel: (id: string, name: string) =>
    req<void>(`/api/models/${id}`, { method: "PATCH", body: JSON.stringify({ name }) }),
  deleteModel: (id: string) => req<void>(`/api/models/${id}`, { method: "DELETE" }),
};
