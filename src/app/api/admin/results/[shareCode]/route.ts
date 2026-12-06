import { getDb } from "@/db/client";
import {
  SHARE_CODE_RE,
  checkAdmin,
  deleteResultAdmin,
  fieldErrors,
  getResultDetail,
  updateResultAdmin,
  updateSchema,
} from "@/server/admin";

// 관리 API: 하나 보기(GET), 고치기(PATCH), 지우기(DELETE)

type Ctx = RouteContext<"/api/admin/results/[shareCode]">;
const notFound = () => Response.json({ error: "NOT_FOUND", message: "이 항목을 찾을 수 없어요." }, { status: 404 });
const serverError = (message: string) => Response.json({ error: "SERVER_ERROR", message }, { status: 500 });

export async function GET(req: Request, ctx: Ctx) {
  const denied = checkAdmin(req);
  if (denied) return denied;
  const { shareCode } = await ctx.params;
  if (!SHARE_CODE_RE.test(shareCode)) return notFound();
  try {
    const item = await getResultDetail(await getDb(), shareCode);
    return item ? Response.json({ item }) : notFound();
  } catch (e) {
    console.error("관리 보기 실패", e);
    return serverError("불러오지 못했어요.");
  }
}

export async function PATCH(req: Request, ctx: Ctx) {
  const denied = checkAdmin(req);
  if (denied) return denied;
  const { shareCode } = await ctx.params;
  if (!SHARE_CODE_RE.test(shareCode)) return notFound();
  const parsed = updateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "INVALID", message: "입력을 확인해 주세요.", fields: fieldErrors(parsed.error) }, { status: 400 });
  }
  try {
    const item = await updateResultAdmin(await getDb(), shareCode, parsed.data);
    return item ? Response.json({ item }) : notFound();
  } catch (e) {
    console.error("관리 수정 실패", e);
    return serverError("저장하지 못했어요. 다시 시도해 주세요.");
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  const denied = checkAdmin(req);
  if (denied) return denied;
  const { shareCode } = await ctx.params;
  if (!SHARE_CODE_RE.test(shareCode)) return notFound();
  try {
    return (await deleteResultAdmin(await getDb(), shareCode)) ? Response.json({ deleted: true }) : notFound();
  } catch (e) {
    console.error("관리 삭제 실패", e);
    return serverError("지우지 못했어요. 다시 시도해 주세요.");
  }
}
