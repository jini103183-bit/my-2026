import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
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

  test("모듈이 두 번 불러와져도(화면 코드와 API 코드가 따로 묶일 때) 같은 폴더는 한 연결만 쓴다", async () => {
    vi.stubEnv("DATABASE_URL", `pglite:${join(dir, "shared")}`);
    vi.resetModules();
    const first = await import("@/db/client");
    vi.resetModules();
    const second = await import("@/db/client");
    expect(first.getDb).not.toBe(second.getDb); // 정말 다른 모듈 복사본인지
    const [a, b] = await Promise.all([first.getDb(), second.getDb()]);
    expect(a).toBe(b);
    vi.unstubAllEnvs();
  }, 30_000);

  test("폴더가 아직 없어도(.data/e2e처럼 상위 폴더까지) 만들어서 연다", async () => {
    vi.resetModules();
    vi.stubEnv("DATABASE_URL", `pglite:${join(dir, "nested", "e2e")}`);
    const { getDb } = await import("@/db/client");
    await expect(getDb()).resolves.toBeDefined();
    vi.unstubAllEnvs();
  }, 30_000);

  test("연결에 한 번 실패해도 그 실패를 붙잡아 두지 않고 다음에 다시 시도한다", async () => {
    vi.resetModules();
    const fileNotDir = join(dir, "not-a-folder");
    writeFileSync(fileNotDir, "x");
    vi.stubEnv("DATABASE_URL", `pglite:${join(fileNotDir, "db")}`); // 파일 아래에는 폴더를 만들 수 없다
    const { getDb } = await import("@/db/client");
    await expect(getDb()).rejects.toThrow();
    vi.stubEnv("DATABASE_URL", `pglite:${join(dir, "retry")}`);
    await expect(getDb()).resolves.toBeDefined();
    vi.unstubAllEnvs();
  }, 30_000);
});
