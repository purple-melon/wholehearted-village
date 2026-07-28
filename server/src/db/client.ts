import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(currentDir, "..", "..", "data");

// Tests point this at ":memory:" (see tests/setup.ts) so they never touch the real dev database.
const dbFilePath = process.env.DATABASE_PATH ?? path.join(dataDir, "wholehearted.sqlite");

if (dbFilePath !== ":memory:") {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new Database(dbFilePath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

interface ColumnInfo {
  name: string;
}

/**
 * Adds a column to an already-existing table if it's missing. SQLite's
 * `CREATE TABLE IF NOT EXISTS` (used in schema.sql) only helps on a fresh
 * database — it does nothing for columns added to a table that already
 * exists on disk, so new columns need this instead.
 */
function ensureColumn(table: string, column: string, columnDefinition: string): void {
  const existingColumns = db.prepare(`PRAGMA table_info(${table})`).all() as ColumnInfo[];
  const alreadyExists = existingColumns.some((c) => c.name === column);
  if (!alreadyExists) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${columnDefinition}`);
  }
}

/** Applies schema.sql, then any additive column migrations. Safe to call on every boot. */
export function runMigrations(): void {
  const schemaPath = path.join(currentDir, "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf-8");
  db.exec(schemaSql);

  // [PHASE 2] Added after the initial schema — see schema.sql for what these are.
  ensureColumn("profiles", "wallet_address", "wallet_address TEXT");
  ensureColumn("profiles", "wallet_private_key", "wallet_private_key TEXT");
  ensureColumn("transactions", "tx_hash", "tx_hash TEXT");

  // Optional profile links — see schema.sql.
  ensureColumn("profiles", "website_url", "website_url TEXT");
  ensureColumn("profiles", "instagram_handle", "instagram_handle TEXT");
  ensureColumn("profiles", "youtube_channel", "youtube_channel TEXT");
  ensureColumn("profiles", "whatsapp_phone", "whatsapp_phone TEXT");

  // Curated preset avatar — see schema.sql. (ensureColumn can't add the
  // CHECK constraint on an existing table, but the app only ever writes
  // the five known keys, and schema.sql's CHECK covers fresh databases.)
  ensureColumn("profiles", "avatar_preset", "avatar_preset TEXT");
}
