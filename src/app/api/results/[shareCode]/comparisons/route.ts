import { getDb } from "@/db/client";
import { comparisonsHandler } from "@/server/handlers/comparisons";
import { withRateLimit } from "@/server/rate-limit";

// A-03 내 비교 목록 (docs/api_명세서.md). 주인만.
const handle = withRateLimit("other", comparisonsHandler(getDb));

export async function GET(req: Request, ctx: RouteContext<"/api/results/[shareCode]/comparisons">) {
  const { shareCode } = await ctx.params;
  return handle(req, shareCode);
}
