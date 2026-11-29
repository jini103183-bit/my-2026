import { beforeEach, describe, expect, test } from "vitest";
import type { Db } from "@/db/client";
import { validateResultInput } from "@/lib/validate";
import { comparisonsHandler } from "@/server/handlers/comparisons";
import { createPairHandler } from "@/server/handlers/create-pair";
import { createResult } from "@/server/results";
import { createTestDb } from "../helpers/test-db";
import { validInput } from "../helpers/answers";

let db: Db;
type Saved = { shareCode: string; ownerToken: string };
let haneul: Saved, byeol: Saved, dal: Saved;

async function save(nickname: string, invitedBy?: string) {
  const v = validateResultInput({ ...validInput(nickname), ...(invitedBy ? { invitedByShareCode: invitedBy } : {}) });
  if (!v.ok) throw new Error("bad input");
  return createResult(db, v.data);
}

async function linkOpen(me: Saved, other: Saved) {
  await createPairHandler(async () => db)(
    new Request("http://localhost/api/pairs", {
      method: "POST",
      headers: { "x-owner-token": me.ownerToken },
      body: JSON.stringify({ myShareCode: me.shareCode, otherShareCode: other.shareCode }),
    }),
  );
}

const list = (code: string, token?: string) =>
  comparisonsHandler(async () => db)(
    new Request(`http://localhost/api/results/${code}/comparisons`, {
      headers: token ? { "x-owner-token": token } : {},
    }),
    code,
  );

beforeEach(async () => {
  db = await createTestDb();
  haneul = await save("하늘");
  byeol = await save("별", haneul.shareCode); // 초대로 짝
  dal = await save("달");
});

describe("GET /api/results/{shareCode}/comparisons (A-03)", () => {
  test("T-56 주인 → 200, 짝인 사람들의 결과", async () => {
    const res = await list(haneul.shareCode, haneul.ownerToken);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.partners.map((p: { nickname: string }) => p.nickname)).toEqual(["별"]);
    expect(body.partners[0].answers).toHaveLength(25);
    expect(Object.keys(body.partners[0]).sort()).toEqual(["answers", "createdAt", "expiresAt", "nickname", "pairedAt", "shareCode"]);
  });

  test("T-23 짝은 양쪽 모두에게 보인다 (초대받은 별 쪽에서도 하늘)", async () => {
    const body = await (await list(byeol.shareCode, byeol.ownerToken)).json();
    expect(body.partners.map((p: { nickname: string }) => p.nickname)).toEqual(["하늘"]);
  });

  test("T-24 짝이 둘이면 둘 다, 짝이 생긴 순서대로", async () => {
    await linkOpen(dal, haneul);
    const body = await (await list(haneul.shareCode, haneul.ownerToken)).json();
    expect(body.partners.map((p: { nickname: string }) => p.nickname)).toEqual(["별", "달"]);
  });

  test("짝이 없으면 빈 목록", async () => {
    const body = await (await list(dal.shareCode, dal.ownerToken)).json();
    expect(body.partners).toEqual([]);
  });

  test("T-57 비밀값 없음 → 401", async () => {
    const res = await list(haneul.shareCode);
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe("NOT_OWNER");
  });

  test("T-58 남의 비밀값 → 401", async () => {
    expect((await list(haneul.shareCode, byeol.ownerToken)).status).toBe(401);
  });

  test("없는 결과 → 404", async () => {
    expect((await list("zzzzzzzzzzzz", haneul.ownerToken)).status).toBe(404);
  });
});
