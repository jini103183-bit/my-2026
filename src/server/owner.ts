import { timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { results } from "@/db/schema";
import { apiError } from "@/server/errors";
import { hashToken } from "@/server/tokens";

export const OWNER_HEADER = "x-owner-token";

/**
 * 주인 확인 (권한정책.md): 머리말 X-Owner-Token의 해시가 그 결과의 owner_token_hash와 같아야 한다.
 * 결과가 없으면 404, 비밀값이 없거나 틀리면 401.
 */
export async function requireOwner(db: Db, shareCode: string, token: string | null): Promise<{ resultId: string } | Response> {
  const [row] = await db
    .select({ id: results.id, hash: results.ownerTokenHash })
    .from(results)
    .where(eq(results.shareCode, shareCode));
  if (!row) return apiError(404, "NOT_FOUND");
  if (!token) return apiError(401, "NOT_OWNER");
  const a = Buffer.from(hashToken(token), "hex");
  const b = Buffer.from(row.hash, "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return apiError(401, "NOT_OWNER");
  return { resultId: row.id };
}
