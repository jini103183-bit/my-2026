import { asc, eq, lte, or } from "drizzle-orm";
import type { Db } from "@/db/client";
import { resultAnswers, resultPairs, results } from "@/db/schema";
import type { ValidResultInput } from "@/lib/validate";
import type { ResultView } from "@/lib/result-view";
import { expiresAtFrom } from "@/server/dates";
import { hashToken, newOwnerToken, newShareCode } from "@/server/tokens";

// 결과 저장·불러오기 (docs/api_명세서.md A-01, A-02)

const SHARE_CODE_TRIES = 3;

/** 비교 짝은 번호가 작은 쪽이 a (erd.md: 한 쌍 한 줄) */
export function orderedPair(x: string, y: string): { resultAId: string; resultBId: string } {
  return x < y ? { resultAId: x, resultBId: y } : { resultAId: y, resultBId: x };
}

/** A-01: 결과와 답 20줄을 한 번에 저장한다. 초대한 결과가 있으면 invited_by와 비교 짝(invite)도 함께 (F-12). */
export async function createResult(
  db: Db,
  input: ValidResultInput,
  now: Date = new Date(),
): Promise<{ shareCode: string; ownerToken: string; pairedWith: string[] }> {
  const ownerToken = newOwnerToken();
  for (let attempt = 1; ; attempt++) {
    const shareCode = newShareCode();
    try {
      const pairedWith: string[] = [];
      await db.transaction(async (tx) => {
        // 초대한 결과가 지워졌으면 연결 없이 저장만 한다 (T-45)
        const inviter = input.invitedByShareCode
          ? (await tx.select({ id: results.id }).from(results).where(eq(results.shareCode, input.invitedByShareCode)))[0]
          : undefined;
        const [row] = await tx
          .insert(results)
          .values({
            shareCode,
            ownerTokenHash: hashToken(ownerToken),
            nickname: input.nickname,
            invitedByResultId: inviter?.id ?? null,
            createdAt: now,
            expiresAt: expiresAtFrom(now),
          })
          .returning({ id: results.id });
        await tx.insert(resultAnswers).values(
          input.answers.map((a) => ({ resultId: row.id, questionKey: a.questionKey, choiceKeys: a.choiceKeys, note: a.note })),
        );
        if (inviter) {
          await tx.insert(resultPairs).values({ ...orderedPair(row.id, inviter.id), madeBy: "invite" });
          pairedWith.push(input.invitedByShareCode!);
        }
      });
      return { shareCode, ownerToken, pairedWith };
    } catch (e) {
      // 결과 번호가 우연히 겹쳤을 때만 다시 만든다
      const msg = String((e as { cause?: { message?: string } }).cause?.message ?? (e as Error).message);
      if (attempt < SHARE_CODE_TRIES && msg.includes("share_code")) continue;
      throw e;
    }
  }
}

/** A-02: 결과 하나. 없으면 null. 내부 번호·비밀값·초대·짝 정보는 내보내지 않는다. */
export async function getResult(db: Db, shareCode: string): Promise<ResultView | null> {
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
    answers,
    createdAt: row.createdAt.toISOString(),
    expiresAt: row.expiresAt.toISOString(),
  };
}

/** A-04: 내 결과와 상대 결과를 비교 짝으로. 이미 있으면 created=false (한 쌍 한 줄, 동시에 와도 하나만). */
export async function createPair(
  db: Db,
  myResultId: string,
  otherShareCode: string,
  madeBy: "invite" | "link_open",
): Promise<{ created: boolean } | "NOT_FOUND" | "SAME_RESULT"> {
  const [other] = await db.select({ id: results.id }).from(results).where(eq(results.shareCode, otherShareCode));
  if (!other) return "NOT_FOUND";
  if (other.id === myResultId) return "SAME_RESULT";
  const inserted = await db
    .insert(resultPairs)
    .values({ ...orderedPair(myResultId, other.id), madeBy })
    .onConflictDoNothing({ target: [resultPairs.resultAId, resultPairs.resultBId] })
    .returning({ id: resultPairs.id });
  return { created: inserted.length > 0 };
}

/** A-03: 내 결과와 짝인 사람들의 결과, 짝이 생긴 순서대로 */
export async function getComparisons(db: Db, resultId: string): Promise<Array<ResultView & { pairedAt: string }>> {
  const pairs = await db
    .select()
    .from(resultPairs)
    .where(or(eq(resultPairs.resultAId, resultId), eq(resultPairs.resultBId, resultId)))
    .orderBy(asc(resultPairs.createdAt), asc(resultPairs.id));
  const out: Array<ResultView & { pairedAt: string }> = [];
  for (const p of pairs) {
    const partnerId = p.resultAId === resultId ? p.resultBId : p.resultAId;
    const [row] = await db.select({ shareCode: results.shareCode }).from(results).where(eq(results.id, partnerId));
    if (!row) continue;
    const view = await getResult(db, row.shareCode);
    if (view) out.push({ ...view, pairedAt: p.createdAt.toISOString() });
  }
  return out;
}

/** A-05: 결과를 지운다. 답·비교 짝은 DB가 함께 지운다(연쇄 삭제), 초대받은 결과는 남는다. */
export async function deleteResult(db: Db, resultId: string): Promise<void> {
  await db.delete(results).where(eq(results.id, resultId));
}

/** 30일 뒤 자동 삭제: expires_at이 지난 결과를 지우고 지운 개수를 돌려준다 (답·짝은 연쇄 삭제) */
export async function deleteExpired(db: Db, now: Date): Promise<number> {
  const gone = await db.delete(results).where(lte(results.expiresAt, now)).returning({ id: results.id });
  return gone.length;
}
