import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

let db: Database.Database | null = null;

/**
 * Open (once) the shared SQLite database. Path comes from SOFTMODELER_DB,
 * defaulting to ./softmodeler.db. Use ":memory:" for tests.
 */
export function getDb(): Database.Database {
  if (db) return db;
  const path = process.env.SOFTMODELER_DB ?? "./softmodeler.db";
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  db = new Database(path);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  migrate(db);
  return db;
}

function migrate(d: Database.Database): void {
  d.exec(`
    CREATE TABLE IF NOT EXISTS apps (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      key         TEXT NOT NULL,
      description TEXT,
      created_at  INTEGER NOT NULL,
      updated_at  INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS models (
      id          TEXT PRIMARY KEY,
      app_id      TEXT NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
      name        TEXT NOT NULL,
      key         TEXT NOT NULL,
      type        TEXT NOT NULL,
      description TEXT,
      xml         TEXT NOT NULL,
      created_at  INTEGER NOT NULL,
      updated_at  INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_models_app ON models(app_id);
  `);
}

/** Test helper: close and reset the connection. */
export function closeDb(): void {
  db?.close();
  db = null;
}
