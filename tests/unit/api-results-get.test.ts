import { beforeEach, describe, expect, test } from "vitest";
import type { Db } from "@/db/client";
import { getResultHandler } from "@/server/handlers/get-result";
import { createResult } from "@/server/results";
import { validateResultInput } from "@/lib/validate";
import { createTestDb } from "../helpers/test-db";
import { validInput } from "../helpers/answers";

let db: Db;
let code: string;

beforeEach(async () => {
  db = await createTestDb();
  const v = validateResultInput({ ...validInput("하늘"), answers: validInput().answers.map((a, i) => (i === 0 ? { ...a, note: "첫눈 온 날" } : a)) });
  if (!v.ok) throw new Error("bad input");
  code = (await createResult(db, v.data, new Date("2026-12-20T12:14:00Z"))).shareCode;
});

const get = (c: string) => getResultHandler(async () => db)(new Request(`http://localhost/api/results/${c}`), c);

describe("GET /api/results/{shareCode} (A-02)", () => {
  test("T-52 있는 결과 → 200, 닉네임·답 20개·한마디", async () => {
    const res = await get(code);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.nickname).toBe("하늘");
    expect(body.answers).toHaveLength(20);
    expect(body.answers.find((a: { questionKey: string }) => a.questionKey === "y01_weather").note).toBe("첫눈 온 날");
    expect(body.createdAt).toBe("2026-12-20T12:14:00.000Z");
    expect(body.expiresAt).toBe("2027-01-19T12:14:00.000Z");
  });

  test("T-53 응답에는 정해진 키만: 내부 번호·비밀값·초대·짝 정보 없음", async () => {
    const body = await (await get(code)).json();
    expect(Object.keys(body).sort()).toEqual(["answers", "createdAt", "expiresAt", "nickname", "shareCode"]);
    for (const a of body.answers) expect(Object.keys(a).sort()).toEqual(["choiceKeys", "note", "questionKey"]);
    expect(JSON.stringify(body)).not.toMatch(/ownerToken|owner_token|invited|resultId|"id"/);
  });

  test("T-40 없는 번호 → 404 NOT_FOUND", async () => {
    const res = await get("zzzzzzzzzzzz");
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "NOT_FOUND", message: "이 링크를 찾을 수 없어요. 받은 링크를 다시 확인해 주세요." });
  });

  test("모양이 틀린 번호도 DB를 보지 않고 404", async () => {
    const res = await getResultHandler(async () => {
      throw new Error("DB를 열면 안 됨");
    })(new Request("http://localhost/api/results/x"), "<script>");
    expect(res.status).toBe(404);
  });

  test("T-41 DB가 실패하면 500 SERVER_ERROR", async () => {
    const res = await getResultHandler(async () => {
      throw new Error("db down");
    })(new Request(`http://localhost/api/results/${code}`), code);
    expect(res.status).toBe(500);
  });
});
