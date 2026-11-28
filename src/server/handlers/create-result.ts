import type { Db } from "@/db/client";
import { validateResultInput } from "@/lib/validate";
import { apiError } from "@/server/errors";
import { createResult } from "@/server/results";

/** POST /api/results (A-01). 테스트에서 DB와 시계를 바꿔 끼울 수 있게 만든다. */
export function createResultHandler(getDb: () => Promise<Db>, now: () => Date = () => new Date()) {
  return async (req: Request): Promise<Response> => {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiError(400, "INVALID_ANSWERS");
    }
    const v = validateResultInput(body);
    if (!v.ok) return apiError(400, v.error);
    try {
      const db = await getDb();
      const created = await createResult(db, v.data, now());
      return Response.json(created, { status: 201 });
    } catch (e) {
      console.error("결과 저장 실패", e);
      return apiError(500, "SERVER_ERROR");
    }
  };
}
