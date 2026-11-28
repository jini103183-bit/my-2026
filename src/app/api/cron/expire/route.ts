import { getDb } from "@/db/client";
import { expireHandler } from "@/server/handlers/expire";

// 30일 지난 편지 자동 삭제 (권한정책.md, F-14). Vercel Cron이 하루 한 번 부른다.
export const GET = expireHandler(getDb);
