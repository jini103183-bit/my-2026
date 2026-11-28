import { getDb } from "@/db/client";
import { deleteResultHandler } from "@/server/handlers/delete-result";
import { getResultHandler } from "@/server/handlers/get-result";

// A-02 결과 불러오기(링크 가진 사람), A-05 내 결과 지우기(주인) — docs/api_명세서.md
const handleGet = getResultHandler(getDb);
const handleDelete = deleteResultHandler(getDb);

export async function GET(req: Request, ctx: RouteContext<"/api/results/[shareCode]">) {
  const { shareCode } = await ctx.params;
  return handleGet(req, shareCode);
}

export async function DELETE(req: Request, ctx: RouteContext<"/api/results/[shareCode]">) {
  const { shareCode } = await ctx.params;
  return handleDelete(req, shareCode);
}
