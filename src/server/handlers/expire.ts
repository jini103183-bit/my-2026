import { timingSafeEqual } from "node:crypto";
import type { Db } from "@/db/client";
import { deleteExpired } from "@/server/results";

/** 머리말 Authorization: Bearer <CRON_SECRET>이 서버 값과 같은지. 서버에 값이 없으면 항상 거절. */
function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const a = Buffer.from(req.headers.get("authorization") ?? "");
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** GET /api/cron/expire: Vercel Cron이 하루 한 번 부른다(vercel.json). 밖에서는 비밀값 없이 쓸 수 없다. */
export function expireHandler(getDb: () => Promise<Db>, now: () => Date = () => new Date()) {
  return async (req: Request): Promise<Response> => {
    if (!authorized(req)) return Response.json({ error: "UNAUTHORIZED" }, { status: 401 });
    try {
      const deleted = await deleteExpired(await getDb(), now());
      return Response.json({ deleted });
    } catch (e) {
      console.error("자동 삭제 실패", e);
      return Response.json({ error: "SERVER_ERROR" }, { status: 500 });
    }
  };
}
