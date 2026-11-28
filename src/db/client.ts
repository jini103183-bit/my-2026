import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { schema } from "@/db/schema";

// 데이터베이스 연결 (docs/plan.md Task 11)
// DATABASE_URL이 "pglite:"로 시작하면 내 컴퓨터의 연습용 DB(PGlite), 아니면 Neon.
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

let cached: Promise<Db> | null = null;

async function connect(url: string): Promise<Db> {
  if (url.startsWith("pglite:")) {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    const dir = url.slice("pglite:".length);
    const db = drizzle({ client: new PGlite(dir || undefined), schema });
    await migrate(db, { migrationsFolder: "drizzle" });
    return db as unknown as Db;
  }
  const { Pool } = await import("@neondatabase/serverless");
  const { drizzle } = await import("drizzle-orm/neon-serverless");
  return drizzle({ client: new Pool({ connectionString: url }), schema }) as unknown as Db;
}

/** 서버에서만 쓴다. 연결은 한 번 만들어 재사용한다. */
export function getDb(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL이 없어요. .env.local에 넣어 주세요 (.env.example 참고).");
  cached ??= connect(url);
  return cached;
}
