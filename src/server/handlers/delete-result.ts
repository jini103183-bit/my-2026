import type { Db } from "@/db/client";
import { apiError } from "@/server/errors";
import { SHARE_CODE_RE } from "@/server/handlers/get-result";
import { OWNER_HEADER, requireOwner } from "@/server/owner";
import { deleteResult } from "@/server/results";

/** DELETE /api/results/{shareCode} (A-05). 주인만. */
export function deleteResultHandler(getDb: () => Promise<Db>) {
  return async (req: Request, shareCode: string): Promise<Response> => {
    if (!SHARE_CODE_RE.test(shareCode)) return apiError(404, "NOT_FOUND");
    try {
      const db = await getDb();
      const owner = await requireOwner(db, shareCode, req.headers.get(OWNER_HEADER));
      if (owner instanceof Response) return owner;
      await deleteResult(db, owner.resultId);
      return Response.json({ deleted: true });
    } catch (e) {
      console.error("결과 지우기 실패", e);
      return apiError(500, "SERVER_ERROR");
    }
  };
}
