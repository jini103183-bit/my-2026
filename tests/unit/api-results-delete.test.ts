import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, test } from "vitest";
import type { Db } from "@/db/client";
import { resultAnswers, resultPairs, results } from "@/db/schema";
import { validateResultInput } from "@/lib/validate";
import { deleteResultHandler } from "@/server/handlers/delete-result";
import { getResult, createResult } from "@/server/results";
import { createTestDb } from "../helpers/test-db";
import { validInput } from "../helpers/answers";

let db: Db;
type Saved = { shareCode: string; ownerToken: string };
let haneul: Saved, byeol: Saved;

async function save(nickname: string, invitedBy?: string) {
  const v = validateResultInput({ ...validInput(nickname), ...(invitedBy ? { invitedByShareCode: invitedBy } : {}) });
  if (!v.ok) throw new Error("bad input");
  return createResult(db, v.data);
}

const del = (code: string, token?: string) =>
  deleteResultHandler(async () => db)(
    new Request(`http://localhost/api/results/${code}`, { method: "DELETE", headers: token ? { "x-owner-token": token } : {} }),
    code,
  );

beforeEach(async () => {
  db = await createTestDb();
  haneul = await save("하늘");
  byeol = await save("별", haneul.shareCode);
});

describe("DELETE /api/results/{shareCode} (A-05)", () => {
  test("T-66·T-67 주인 → 200 deleted, 이후 불러오기 없음, 답·짝 0줄", async () => {
    const res = await del(haneul.shareCode, haneul.ownerToken);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ deleted: true });
    expect(await getResult(db, haneul.shareCode)).toBeNull();
    expect(await db.select().from(resultPairs)).toHaveLength(0);
    const left = await db.select().from(results);
    expect(left.map((r) => r.nickname)).toEqual(["별"]);
    expect(await db.select().from(resultAnswers).where(eq(resultAnswers.resultId, left[0].id))).toHaveLength(20);
  });

  test("T-74 이미 지운 결과를 다시 지우면 404", async () => {
    await del(haneul.shareCode, haneul.ownerToken);
    const again = await del(haneul.shareCode, haneul.ownerToken);
    expect(again.status).toBe(404);
  });

  test("T-76 비밀값 없음 → 401, 결과 그대로", async () => {
    const res = await del(haneul.shareCode);
    expect(res.status).toBe(401);
    expect(await getResult(db, haneul.shareCode)).not.toBeNull();
  });

  test("T-77 남의 비밀값 → 401, 결과 그대로", async () => {
    const res = await del(haneul.shareCode, byeol.ownerToken);
    expect(res.status).toBe(401);
    expect(await getResult(db, haneul.shareCode)).not.toBeNull();
  });

  test("T-75 초대한 하늘이 지워도 초대받은 별의 결과는 열린다", async () => {
    await del(haneul.shareCode, haneul.ownerToken);
    const b = await getResult(db, byeol.shareCode);
    expect(b?.nickname).toBe("별");
  });
});
