// 배포(Vercel) 빌드 때 Neon에 표를 만든다/고친다 (drizzle/ 폴더의 마이그레이션).
// 연결 주소는 Vercel 환경 변수 DATABASE_URL에서만 읽는다. 없으면(로컬 연습용 등) 건너뛴다.
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";

const url = process.env.DATABASE_URL;
if (!url || url.startsWith("pglite:")) {
  console.log("[migrate] DATABASE_URL이 Neon 주소가 아니라서 건너뜀");
  process.exit(0);
}
const pool = new Pool({ connectionString: url });
try {
  await migrate(drizzle({ client: pool }), { migrationsFolder: "drizzle" });
  console.log("[migrate] 완료");
} finally {
  await pool.end();
}
