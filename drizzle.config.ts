import { defineConfig } from "drizzle-kit";

// 마이그레이션 SQL은 drizzle/ 폴더에 만든다. Neon에 적용하는 건 20단계(배포)에서.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
