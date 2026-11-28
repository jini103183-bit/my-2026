import { beforeEach, describe, expect, test } from "vitest";
import type { Db } from "@/db/client";
import { resultPairs } from "@/db/schema";
import { validateResultInput } from "@/lib/validate";
import { createPairHandler } from "@/server/handlers/create-pair";
import { createResult } from "@/server/results";
import { createTestDb } from "../helpers/test-db";
import { validInput } from "../helpers/answers";

let db: Db;
let haneul: { shareCode: string; ownerToken: string };
let byeol: { shareCode: string; ownerToken: string };

async function save(nickname: string) {
  const v = validateResultInput(validInput(nickname));
  if (!v.ok) throw new Error("bad input");
  return createResult(db, v.data);
}

beforeEach(async () => {
  db = await createTestDb();
  haneul = await save("하늘");
  byeol = await save("별");
});

function pair(body: unknown, token?: string) {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (token !== undefined) headers["x-owner-token"] = token;
  return createPairHandler(async () => db)(
    new Request("http://localhost/api/pairs", { method: "POST", headers, body: JSON.stringify(body) }),
  );
}

describe("POST /api/pairs (A-04)", () => {
  test("T-60 주인이 자기 비밀값으로 → 201, 짝 1줄(link_open)", async () => {
    const res = await pair({ myShareCode: haneul.shareCode, otherShareCode: byeol.shareCode }, haneul.ownerToken);
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ paired: true, alreadyPaired: false });
    const rows = await db.select().from(resultPairs);
    expect(rows).toHaveLength(1);
    expect(rows[0].madeBy).toBe("link_open");
  });

  test("T-28 같은 짝을 다시 → 200 alreadyPaired, 줄은 그대로 1줄 (반대 방향도 같은 짝)", async () => {
    await pair({ myShareCode: haneul.shareCode, otherShareCode: byeol.shareCode }, haneul.ownerToken);
    const again = await pair({ myShareCode: byeol.shareCode, otherShareCode: haneul.shareCode }, byeol.ownerToken);
    expect(again.status).toBe(200);
    expect(await again.json()).toEqual({ paired: true, alreadyPaired: true });
    expect(await db.select().from(resultPairs)).toHaveLength(1);
  });

  test("Review Focus 4 두 사람이 동시에 열어도 짝은 1줄, 둘 다 정상 응답", async () => {
    const [a, b] = await Promise.all([
      pair({ myShareCode: haneul.shareCode, otherShareCode: byeol.shareCode }, haneul.ownerToken),
      pair({ myShareCode: byeol.shareCode, otherShareCode: haneul.shareCode }, byeol.ownerToken),
    ]);
    expect([a.status, b.status].sort()).toEqual([200, 201]);
    expect(await db.select().from(resultPairs)).toHaveLength(1);
  });

  test("T-49 내 결과와 같은 결과 → 400 SAME_RESULT", async () => {
    const res = await pair({ myShareCode: haneul.shareCode, otherShareCode: haneul.shareCode }, haneul.ownerToken);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "SAME_RESULT", message: "내 결과와는 비교할 수 없어요." });
  });

  test("T-59 비밀값 없음 / 남의 비밀값 → 401 NOT_OWNER, 짝 안 생김", async () => {
    const none = await pair({ myShareCode: haneul.shareCode, otherShareCode: byeol.shareCode });
    expect(none.status).toBe(401);
    expect(await none.json()).toEqual({ error: "NOT_OWNER", message: "이 폰에서 만든 결과가 아니에요." });
    const wrong = await pair({ myShareCode: haneul.shareCode, otherShareCode: byeol.shareCode }, byeol.ownerToken);
    expect(wrong.status).toBe(401);
    expect(await db.select().from(resultPairs)).toHaveLength(0);
  });

  test("상대 결과가 없으면 404 NOT_FOUND", async () => {
    const res = await pair({ myShareCode: haneul.shareCode, otherShareCode: "zzzzzzzzzzzz" }, haneul.ownerToken);
    expect(res.status).toBe(404);
  });

  test("내 결과가 없으면 404 NOT_FOUND", async () => {
    const res = await pair({ myShareCode: "zzzzzzzzzzzz", otherShareCode: byeol.shareCode }, haneul.ownerToken);
    expect(res.status).toBe(404);
  });

  test("모양이 틀린 요청 → 400", async () => {
    const res = await pair({ myShareCode: 1 }, haneul.ownerToken);
    expect(res.status).toBe(400);
  });
});
