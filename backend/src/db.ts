import Database, { type Database as DatabaseType } from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

export const DEFAULT_DB_PATH = join(process.cwd(), "data", "todos.db");

export function openDb(path: string = DEFAULT_DB_PATH): DatabaseType {
  mkdirSync(dirname(path), { recursive: true });
  return new Database(path);
}

export function initDb(db: DatabaseType): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _scaffold_ping (
      id INTEGER PRIMARY KEY
    );
  `);
}
