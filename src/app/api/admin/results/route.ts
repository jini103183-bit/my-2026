import { getDb } from "@/db/client";
import { checkAdmin, createResultAdmin, createSchema, fieldErrors, listResults } from "@/server/admin";

// 관리 API: 목록(GET), 새로 등록(POST). 관리 화면과 db-admin 스킬이 함께 쓴다.

export async function GET(req: Request) {
  const denied = checkAdmin(req);
  if (denied) return denied;
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  try {
    return Response.json({ items: await listResults(await getDb(), q) });
  } catch (e) {
    console.error("관리 목록 실패", e);
    return Response.json({ error: "SERVER_ERROR", message: "목록을 불러오지 못했어요." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = checkAdmin(req);
  if (denied) return denied;
  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "INVALID", message: "입력을 확인해 주세요.", fields: fieldErrors(parsed.error) }, { status: 400 });
  }
  try {
    return Response.json({ item: await createResultAdmin(await getDb(), parsed.data) }, { status: 201 });
  } catch (e) {
    console.error("관리 등록 실패", e);
    return Response.json({ error: "SERVER_ERROR", message: "등록하지 못했어요. 다시 시도해 주세요." }, { status: 500 });
  }
}
