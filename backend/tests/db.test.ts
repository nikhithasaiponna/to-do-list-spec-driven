import { describe, it, expect, afterEach } from "vitest";
import { unlinkSync, existsSync } from "node:fs";
import { join } from "node:path";
import { openDb, initDb } from "../src/db.js";

const TMP_DB = join(process.cwd(), "data", "test-init.db");

afterEach(() => {
  if (existsSync(TMP_DB)) unlinkSync(TMP_DB);
});

describe("initDb()", () => {
  it("creates the _scaffold_ping table", () => {
    const db = openDb(TMP_DB);
    initDb(db);
    const row = db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='_scaffold_ping'",
      )
      .get() as { name: string } | undefined;
    expect(row?.name).toBe("_scaffold_ping");
    db.close();
  });
});
