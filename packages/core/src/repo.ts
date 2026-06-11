import { getDb } from "./db.js";
import { generateProcess } from "./bpmn.js";
import { generateDecision } from "./dmn.js";
import type { AppRecord, AppSummary, ModelRecord, ModelType } from "./types.js";

const uid = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

/** Seed XML for a freshly created model when the caller supplies none. */
function seedXml(
  type: ModelType,
  opts: { name: string; key: string; description?: string },
): string {
  if (type === "bpmn") return generateProcess(opts);
  if (type === "dmn") return generateDecision(opts);
  return ""; // cmmn: no editor/seed yet
}

interface AppRow {
  id: string;
  name: string;
  key: string;
  description: string | null;
  created_at: number;
  updated_at: number;
}
interface ModelRow extends AppRow {
  app_id: string;
  type: string;
  xml: string;
}

const toApp = (r: AppRow): AppRecord => ({
  id: r.id,
  name: r.name,
  key: r.key,
  description: r.description,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const toModel = (r: ModelRow): ModelRecord => ({
  id: r.id,
  appId: r.app_id,
  name: r.name,
  key: r.key,
  type: r.type as ModelType,
  description: r.description,
  xml: r.xml,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

// ── Apps ──

export function listApps(): AppSummary[] {
  const rows = getDb()
    .prepare(
      `SELECT a.*, (SELECT COUNT(*) FROM models m WHERE m.app_id = a.id) AS model_count
       FROM apps a ORDER BY a.updated_at DESC`,
    )
    .all() as (AppRow & { model_count: number })[];
  return rows.map((r) => ({ ...toApp(r), modelCount: r.model_count }));
}

export function getApp(id: string): AppRecord | undefined {
  const row = getDb().prepare(`SELECT * FROM apps WHERE id = ?`).get(id) as AppRow | undefined;
  return row ? toApp(row) : undefined;
}

export function createApp(input: { name: string; key: string; description?: string }): AppRecord {
  const now = Date.now();
  const app: AppRecord = {
    id: uid("app"),
    name: input.name,
    key: input.key,
    description: input.description ?? null,
    createdAt: now,
    updatedAt: now,
  };
  getDb()
    .prepare(`INSERT INTO apps (id, name, key, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(app.id, app.name, app.key, app.description, app.createdAt, app.updatedAt);
  return app;
}

export function renameApp(id: string, name: string): void {
  getDb().prepare(`UPDATE apps SET name = ?, updated_at = ? WHERE id = ?`).run(name, Date.now(), id);
}

export function deleteApp(id: string): void {
  getDb().prepare(`DELETE FROM apps WHERE id = ?`).run(id);
}

// ── Models ──

export function listModels(appId: string): ModelRecord[] {
  const rows = getDb()
    .prepare(`SELECT * FROM models WHERE app_id = ? ORDER BY updated_at DESC`)
    .all(appId) as ModelRow[];
  return rows.map(toModel);
}

/** All models across all apps, each tagged with its app name (for a global list). */
export function listAllModels(): (ModelRecord & { appName: string })[] {
  const rows = getDb()
    .prepare(
      `SELECT m.*, a.name AS app_name FROM models m JOIN apps a ON a.id = m.app_id ORDER BY m.updated_at DESC`,
    )
    .all() as (ModelRow & { app_name: string })[];
  return rows.map((r) => ({ ...toModel(r), appName: r.app_name }));
}

export function getModel(id: string): ModelRecord | undefined {
  const row = getDb().prepare(`SELECT * FROM models WHERE id = ?`).get(id) as ModelRow | undefined;
  return row ? toModel(row) : undefined;
}

export function createModel(
  appId: string,
  input: { name: string; key: string; type: ModelType; description?: string; xml?: string },
): ModelRecord {
  const now = Date.now();
  const xml = input.xml ?? seedXml(input.type, input);
  const model: ModelRecord = {
    id: uid("model"),
    appId,
    name: input.name,
    key: input.key,
    type: input.type,
    description: input.description ?? null,
    xml,
    createdAt: now,
    updatedAt: now,
  };
  getDb()
    .prepare(
      `INSERT INTO models (id, app_id, name, key, type, description, xml, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(model.id, model.appId, model.name, model.key, model.type, model.description, model.xml, model.createdAt, model.updatedAt);
  // touch parent app
  getDb().prepare(`UPDATE apps SET updated_at = ? WHERE id = ?`).run(now, appId);
  return model;
}

export function updateModelXml(id: string, xml: string): void {
  getDb().prepare(`UPDATE models SET xml = ?, updated_at = ? WHERE id = ?`).run(xml, Date.now(), id);
}

export function renameModel(id: string, name: string): void {
  getDb().prepare(`UPDATE models SET name = ?, updated_at = ? WHERE id = ?`).run(name, Date.now(), id);
}

export function deleteModel(id: string): void {
  getDb().prepare(`DELETE FROM models WHERE id = ?`).run(id);
}
