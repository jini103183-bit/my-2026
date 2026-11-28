import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sql } from "drizzle-orm";
import { afterAll, describe, expect, test, vi } from "vitest";

// getDb가 DATABASE_URL=pglite:<폴더>일 때 파일 DB를 열고 마이그레이션을 적용하는지
const dir = mkdtempSync(join(tmpdir(), "my2026-db-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("getDb (연습용 PGlite)", () => {
  test("DATABASE_URL이 없으면 안내와 함께 실패", async () => {
    vi.resetModules();
    vi.stubEnv("DATABASE_URL", "");
    const { getDb } = await import("@/db/client");
    expect(() => getDb()).toThrow(/DATABASE_URL/);
    vi.unstubAllEnvs();
  });

  test("pglite: 주소면 파일 DB에 표 3개가 만들어진다", async () => {
    vi.resetModules();
    vi.stubEnv("DATABASE_URL", `pglite:${dir}`);
    const { getDb } = await import("@/db/client");
    const db = await getDb();
    const rows = await db.execute(
      sql`select table_name from information_schema.tables where table_schema = 'public' order by table_name`,
    );
    const names = (rows as unknown as { rows: Array<{ table_name: string }> }).rows.map((r) => r.table_name);
    expect(names).toEqual(expect.arrayContaining(["result_answers", "result_pairs", "results"]));
    expect(await getDb()).toBe(db); // 연결은 재사용
    vi.unstubAllEnvs();
  }, 30_000);
});
