import type { Db } from "@/db/client";
import { apiError } from "@/server/errors";
import { getResult } from "@/server/results";

export const SHARE_CODE_RE = /^[a-z0-9]{12}$/;

/** GET /api/results/{shareCode} (A-02). 링크 가진 사람 누구나. */
export function getResultHandler(getDb: () => Promise<Db>) {
  return async (_req: Request, shareCode: string): Promise<Response> => {
    if (!SHARE_CODE_RE.test(shareCode)) return apiError(404, "NOT_FOUND");
    try {
      const result = await getResult(await getDb(), shareCode);
      if (!result) return apiError(404, "NOT_FOUND");
      return Response.json(result);
    } catch (e) {
      console.error("결과 불러오기 실패", e);
      return apiError(500, "SERVER_ERROR");
    }
  };
}
