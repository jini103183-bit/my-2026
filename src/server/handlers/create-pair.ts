import { z } from "zod";
import type { Db } from "@/db/client";
import { apiError } from "@/server/errors";
import { OWNER_HEADER, requireOwner } from "@/server/owner";
import { createPair } from "@/server/results";
import { SHARE_CODE_RE } from "@/server/handlers/get-result";

const body = z.object({ myShareCode: z.string(), otherShareCode: z.string() });

/** POST /api/pairs (A-04). 주인(내 결과) + 링크 가진 사람(상대 결과). */
export function createPairHandler(getDb: () => Promise<Db>) {
  return async (req: Request): Promise<Response> => {
    const parsed = body.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return apiError(400, "BAD_REQUEST");
    const { myShareCode, otherShareCode } = parsed.data;
    if (!SHARE_CODE_RE.test(myShareCode) || !SHARE_CODE_RE.test(otherShareCode)) return apiError(404, "NOT_FOUND");
    if (myShareCode === otherShareCode) return apiError(400, "SAME_RESULT");
    try {
      const db = await getDb();
      const owner = await requireOwner(db, myShareCode, req.headers.get(OWNER_HEADER));
      if (owner instanceof Response) return owner;
      const r = await createPair(db, owner.resultId, otherShareCode, "link_open");
      if (r === "NOT_FOUND") return apiError(404, "NOT_FOUND");
      if (r === "SAME_RESULT") return apiError(400, "SAME_RESULT");
      return Response.json({ paired: true, alreadyPaired: !r.created }, { status: r.created ? 201 : 200 });
    } catch (e) {
      console.error("비교 짝 만들기 실패", e);
      return apiError(500, "SERVER_ERROR");
    }
  };
}
