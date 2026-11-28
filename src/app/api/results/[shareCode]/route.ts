import { getDb } from "@/db/client";
import { getResultHandler } from "@/server/handlers/get-result";

// A-02 결과 불러오기 (docs/api_명세서.md). 링크 가진 사람 누구나.
const handleGet = getResultHandler(getDb);

export async function GET(req: Request, ctx: RouteContext<"/api/results/[shareCode]">) {
  const { shareCode } = await ctx.params;
  return handleGet(req, shareCode);
}
