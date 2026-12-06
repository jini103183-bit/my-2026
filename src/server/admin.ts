import { timingSafeEqual } from "node:crypto";
import { and, asc, count, desc, eq, ilike } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db/client";
import { resultAnswers, results } from "@/db/schema";
import { NOTE_MAX } from "@/lib/draft";
import { NICKNAME_MAX } from "@/lib/nickname";
import { expiresAtFrom } from "@/server/dates";
import { hashToken, newOwnerToken, newShareCode } from "@/server/tokens";

// 관리 화면(/admin)과 에이전트 스킬(.claude/skills/db-admin)이 함께 쓰는 DB 등록·수정·삭제.
// 둘 다 /api/admin/results API를 거쳐 이 함수들을 부른다. 그래서 같은 DB를 같은 규칙으로 다룬다.

export const ADMIN_HEADER = "x-admin-token";

/**
 * 관리자 확인. ADMIN_TOKEN이 있으면 머리말 값이 같아야 한다.
 * ADMIN_TOKEN이 없으면 개발 중(내 컴퓨터)에만 열어 두고, 배포된 곳에서는 관리 API를 아예 닫는다.
 */
export function checkAdmin(req: Request): Response | null {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected) {
    if (process.env.NODE_ENV === "production") return Response.json({ error: "NOT_FOUND" }, { status: 404 });
    return null;
  }
  const got = req.headers.get(ADMIN_HEADER) ?? "";
  const a = Buffer.from(hashToken(got));
  const b = Buffer.from(hashToken(expected));
  if (!timingSafeEqual(a, b)) {
    return Response.json({ error: "UNAUTHORIZED", message: "관리자 비밀값이 맞지 않아요." }, { status: 401 });
  }
  return null;
}

export type AdminRow = {
  shareCode: string;
  nickname: string;
  answerCount: number;
  createdAt: string;
  expiresAt: string;
};

export type AdminDetail = AdminRow & {
  answers: Array<{ questionKey: string; choiceKeys: string[]; note: string }>;
};

const nickname = z
  .string()
  .trim()
  .min(1, "이름을 적어 주세요.")
  .refine((v) => Array.from(v).length <= NICKNAME_MAX, `이름은 ${NICKNAME_MAX}자까지 적을 수 있어요.`);
const expiresAt = z
  .string()
  .refine((v) => !Number.isNaN(Date.parse(v)), "보관 기한 날짜가 올바르지 않아요.");
const note = z
  .string()
  .transform((v) => v.replace(/\s*[\r\n]+\s*/g, " ").trim())
  .refine((v) => Array.from(v).length <= NOTE_MAX, `한마디는 ${NOTE_MAX}자까지 적을 수 있어요.`);

export const createSchema = z.object({ nickname, expiresAt: expiresAt.optional() });
export const updateSchema = z.object({
  nickname: nickname.optional(),
  expiresAt: expiresAt.optional(),
  notes: z.record(z.string(), note).optional(),
});

/** 검사 실패를 화면에 보여줄 { 칸 이름: 메시지 } 로 바꾼다 */
export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

export const SHARE_CODE_RE = /^[a-z0-9]{12}$/;

export async function listResults(db: Db, q = ""): Promise<AdminRow[]> {
  const rows = await db
    .select({
      shareCode: results.shareCode,
      nickname: results.nickname,
      createdAt: results.createdAt,
      expiresAt: results.expiresAt,
      answerCount: count(resultAnswers.questionKey),
    })
    .from(results)
    .leftJoin(resultAnswers, eq(resultAnswers.resultId, results.id))
    .where(q ? ilike(results.nickname, `%${q.replace(/[%_\\]/g, "\\$&")}%`) : undefined)
    .groupBy(results.id)
    .orderBy(desc(results.createdAt))
    .limit(500);
  return rows.map((r) => ({
    ...r,
    answerCount: Number(r.answerCount),
    createdAt: r.createdAt.toISOString(),
    expiresAt: r.expiresAt.toISOString(),
  }));
}

export async function getResultDetail(db: Db, shareCode: string): Promise<AdminDetail | null> {
  const [row] = await db.select().from(results).where(eq(results.shareCode, shareCode));
  if (!row) return null;
  const answers = await db
    .select({ questionKey: resultAnswers.questionKey, choiceKeys: resultAnswers.choiceKeys, note: resultAnswers.note })
    .from(resultAnswers)
    .where(eq(resultAnswers.resultId, row.id))
    .orderBy(asc(resultAnswers.questionKey));
  return {
    shareCode: row.shareCode,
    nickname: row.nickname,
    answerCount: answers.length,
    createdAt: row.createdAt.toISOString(),
    expiresAt: row.expiresAt.toISOString(),
    answers,
  };
}

/** 새 항목: 이름과 보관 기한만. 답은 비어 있다. 주인 비밀값은 만들되 돌려주지 않는다(관리자가 만든 항목). */
export async function createResultAdmin(db: Db, input: z.output<typeof createSchema>, now = new Date()): Promise<AdminDetail> {
  for (let attempt = 1; ; attempt++) {
    const shareCode = newShareCode();
    try {
      await db.insert(results).values({
        shareCode,
        ownerTokenHash: hashToken(newOwnerToken()),
        nickname: input.nickname,
        createdAt: now,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : expiresAtFrom(now),
      });
      return (await getResultDetail(db, shareCode))!;
    } catch (e) {
      const msg = String((e as { cause?: { message?: string } }).cause?.message ?? (e as Error).message);
      if (attempt < 3 && msg.includes("share_code")) continue;
      throw e;
    }
  }
}

export async function updateResultAdmin(
  db: Db,
  shareCode: string,
  input: z.output<typeof updateSchema>,
): Promise<AdminDetail | null> {
  const [row] = await db.select({ id: results.id }).from(results).where(eq(results.shareCode, shareCode));
  if (!row) return null;
  await db.transaction(async (tx) => {
    const set: Partial<typeof results.$inferInsert> = {};
    if (input.nickname !== undefined) set.nickname = input.nickname;
    if (input.expiresAt !== undefined) set.expiresAt = new Date(input.expiresAt);
    if (Object.keys(set).length) await tx.update(results).set(set).where(eq(results.id, row.id));
    for (const [questionKey, value] of Object.entries(input.notes ?? {})) {
      await tx
        .update(resultAnswers)
        .set({ note: value })
        .where(and(eq(resultAnswers.resultId, row.id), eq(resultAnswers.questionKey, questionKey)));
    }
  });
  return getResultDetail(db, shareCode);
}

/** 지우기: 답과 비교 짝은 DB의 cascade로 함께 지워진다 */
export async function deleteResultAdmin(db: Db, shareCode: string): Promise<boolean> {
  const deleted = await db.delete(results).where(eq(results.shareCode, shareCode)).returning({ id: results.id });
  return deleted.length > 0;
}
