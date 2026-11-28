import type { Db } from "@/db/client";
import { apiError } from "@/server/errors";
import { SHARE_CODE_RE } from "@/server/handlers/get-result";
import { OWNER_HEADER, requireOwner } from "@/server/owner";
import { getComparisons } from "@/server/results";

/** GET /api/results/{shareCode}/comparisons (A-03). 주인만. */
export function comparisonsHandler(getDb: () => Promise<Db>) {
  return async (req: Request, shareCode: string): Promise<Response> => {
    if (!SHARE_CODE_RE.test(shareCode)) return apiError(404, "NOT_FOUND");
    try {
      const db = await getDb();
      const owner = await requireOwner(db, shareCode, req.headers.get(OWNER_HEADER));
      if (owner instanceof Response) return owner;
      return Response.json({ partners: await getComparisons(db, owner.resultId) });
    } catch (e) {
      console.error("비교 목록 불러오기 실패", e);
      return apiError(500, "SERVER_ERROR");
    }
  };
}
