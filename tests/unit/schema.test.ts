import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, test } from "vitest";
import { resultAnswers, resultPairs, results } from "@/db/schema";
import type { Db } from "@/db/client";
import { createTestDb } from "../helpers/test-db";

let db: Db;

beforeEach(async () => {
  db = await createTestDb();
});

async function addResult(nickname: string, invitedByResultId: string | null = null) {
  const [r] = await db
    .insert(results)
    .values({
      shareCode: `${nickname}code`.padEnd(12, "x").slice(0, 12),
      ownerTokenHash: "h".repeat(64),
      nickname,
      invitedByResultId,
      expiresAt: new Date("2027-01-19T00:00:00Z"),
    })
    .returning();
  await db.insert(resultAnswers).values([
    { resultId: r.id, questionKey: "y01_weather", choiceKeys: ["c01", "c03"], note: "첫눈 온 날" },
    { resultId: r.id, questionKey: "y02_words", choiceKeys: ["c02"] },
  ]);
  return r;
}

function pairOf(x: string, y: string) {
  return x < y ? { resultAId: x, resultBId: y } : { resultAId: y, resultBId: x };
}

describe("표 4개 → 3개 (erd.md, 질문 구조 변경 후)", () => {
  test("결과와 답을 저장하고 읽는다. 고른 번호 배열과 순서가 그대로", async () => {
    const r = await addResult("하늘");
    const rows = await db.select().from(resultAnswers).where(eq(resultAnswers.resultId, r.id));
    const y01 = rows.find((x) => x.questionKey === "y01_weather")!;
    expect(y01.choiceKeys).toEqual(["c01", "c03"]);
    expect(y01.note).toBe("첫눈 온 날");
    expect(rows.find((x) => x.questionKey === "y02_words")!.note).toBe("");
  });

  test("결과를 지우면 답과 비교 짝이 함께 사라진다", async () => {
    const a = await addResult("하늘");
    const b = await addResult("별");
    await db.insert(resultPairs).values({ ...pairOf(a.id, b.id), madeBy: "invite" });
    await db.delete(results).where(eq(results.id, a.id));
    expect(await db.select().from(resultAnswers).where(eq(resultAnswers.resultId, a.id))).toHaveLength(0);
    expect(await db.select().from(resultPairs)).toHaveLength(0);
    expect(await db.select().from(resultAnswers).where(eq(resultAnswers.resultId, b.id))).toHaveLength(2);
  });

  test("같은 짝은 두 번 넣을 수 없다", async () => {
    const a = await addResult("하늘");
    const b = await addResult("별");
    await db.insert(resultPairs).values({ ...pairOf(a.id, b.id), madeBy: "invite" });
    await expect(db.insert(resultPairs).values({ ...pairOf(a.id, b.id), madeBy: "link_open" })).rejects.toThrow();
  });

  test("짝은 번호가 작은 쪽이 resultAId여야 한다", async () => {
    const a = await addResult("하늘");
    const b = await addResult("별");
    const { resultAId, resultBId } = pairOf(a.id, b.id);
    await expect(
      db.insert(resultPairs).values({ resultAId: resultBId, resultBId: resultAId, madeBy: "invite" }),
    ).rejects.toThrow();
  });

  test("한 결과에 같은 질문 답은 한 줄만", async () => {
    const a = await addResult("하늘");
    await expect(
      db.insert(resultAnswers).values({ resultId: a.id, questionKey: "y01_weather", choiceKeys: ["c02"] }),
    ).rejects.toThrow();
  });

  test("결과 링크 번호는 겹칠 수 없다", async () => {
    await addResult("하늘");
    await expect(addResult("하늘")).rejects.toThrow();
  });

  test("초대한 결과를 지우면 초대받은 결과는 남고 invitedByResultId만 비워진다", async () => {
    const a = await addResult("하늘");
    const b = await addResult("별", a.id);
    await db.delete(results).where(eq(results.id, a.id));
    const [left] = await db.select().from(results).where(eq(results.id, b.id));
    expect(left.invitedByResultId).toBeNull();
  });

  test("made_by는 invite / link_open만", async () => {
    const a = await addResult("하늘");
    const b = await addResult("별");
    await expect(
      db.insert(resultPairs).values({ ...pairOf(a.id, b.id), madeBy: "other" as "invite" }),
    ).rejects.toThrow();
  });
});
