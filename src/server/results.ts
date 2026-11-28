import { asc, eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { resultAnswers, results } from "@/db/schema";
import type { ValidResultInput } from "@/lib/validate";
import type { ResultView } from "@/lib/result-view";
import { expiresAtFrom } from "@/server/dates";
import { hashToken, newOwnerToken, newShareCode } from "@/server/tokens";

// 결과 저장·불러오기 (docs/api_명세서.md A-01, A-02)

const SHARE_CODE_TRIES = 3;

/** A-01: 결과와 답 20줄을 한 번에 저장한다. 초대 연결(pairedWith)은 14단계에서. */
export async function createResult(
  db: Db,
  input: ValidResultInput,
  now: Date = new Date(),
): Promise<{ shareCode: string; ownerToken: string; pairedWith: string[] }> {
  const ownerToken = newOwnerToken();
  for (let attempt = 1; ; attempt++) {
    const shareCode = newShareCode();
    try {
      await db.transaction(async (tx) => {
        const [row] = await tx
          .insert(results)
          .values({
            shareCode,
            ownerTokenHash: hashToken(ownerToken),
            nickname: input.nickname,
            createdAt: now,
            expiresAt: expiresAtFrom(now),
          })
          .returning({ id: results.id });
        await tx.insert(resultAnswers).values(
          input.answers.map((a) => ({ resultId: row.id, questionKey: a.questionKey, choiceKeys: a.choiceKeys, note: a.note })),
        );
      });
      return { shareCode, ownerToken, pairedWith: [] };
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
