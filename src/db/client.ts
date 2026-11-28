import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { schema } from "@/db/schema";

// 데이터베이스 연결 (docs/plan.md Task 11)
// DATABASE_URL이 "pglite:"로 시작하면 내 컴퓨터의 연습용 DB(PGlite), 아니면 Neon.
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

// 연결은 프로세스 전체에서 주소마다 하나만 둔다. Next.js는 화면 코드와 API 코드를 따로 묶어
// 이 파일을 두 번 불러올 수 있고, 연습용 DB(PGlite)는 같은 폴더를 두 곳에서 열면 망가진다.
const g = globalThis as unknown as { __my2026Db?: Map<string, Promise<Db>> };
const connections = (g.__my2026Db ??= new Map());

async function connect(url: string): Promise<Db> {
  if (url.startsWith("pglite:")) {
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    const dir = url.slice("pglite:".length);
    if (dir) {
      // PGlite는 상위 폴더를 만들지 않는다 (.data/e2e처럼 처음 쓰는 경로)
      const { mkdirSync } = await import("node:fs");
      mkdirSync(dir, { recursive: true });
    }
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
  let conn = connections.get(url);
  if (!conn) {
    // 실패한 연결은 붙잡아 두지 않는다. 다음 요청에서 다시 시도한다.
    conn = connect(url).catch((e) => {
      connections.delete(url);
      throw e;
    });
    connections.set(url, conn);
  }
  return conn;
}
