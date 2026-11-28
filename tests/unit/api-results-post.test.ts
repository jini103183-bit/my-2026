import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, test } from "vitest";
import type { Db } from "@/db/client";
import { resultAnswers, resultPairs, results } from "@/db/schema";
import { createResultHandler } from "@/server/handlers/create-result";
import { hashToken } from "@/server/tokens";
import { createTestDb } from "../helpers/test-db";
import { validInput } from "../helpers/answers";

let db: Db;
const NOW = new Date("2026-12-20T21:14:00+09:00");

beforeEach(async () => {
  db = await createTestDb();
});

const post = (body: unknown, raw = false) =>
  createResultHandler(async () => db, () => NOW)(
    new Request("http://localhost/api/results", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: raw ? (body as string) : JSON.stringify(body),
    }),
  );

describe("POST /api/results (A-01)", () => {
  test("T-11·T-51 정상 → 201, 12자 결과 번호와 비밀값, pairedWith는 빈 목록", async () => {
    const res = await post(validInput("하늘"));
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.shareCode).toMatch(/^[a-z0-9]{12}$/);
    expect(body.ownerToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(body.pairedWith).toEqual([]);
  });

  test("DB에는 비밀값 원문 대신 해시만, 답 20줄", async () => {
    const body = await (await post(validInput("하늘"))).json();
    const [row] = await db.select().from(results).where(eq(results.shareCode, body.shareCode));
    expect(row.nickname).toBe("하늘");
    expect(row.ownerTokenHash).toBe(hashToken(body.ownerToken));
    expect(JSON.stringify(row)).not.toContain(body.ownerToken);
    expect(await db.select().from(resultAnswers).where(eq(resultAnswers.resultId, row.id))).toHaveLength(20);
  });

  test("T-72 2026-12-20 21:14에 저장 → expires_at 2027-01-19 21:14", async () => {
    const body = await (await post(validInput())).json();
    const [row] = await db.select().from(results).where(eq(results.shareCode, body.shareCode));
    expect(row.createdAt.toISOString()).toBe(NOW.toISOString());
    expect(row.expiresAt.toISOString()).toBe(new Date("2027-01-19T21:14:00+09:00").toISOString());
  });

  test("T-47·T-48 잘못된 입력 → 400과 정확한 error·message, 저장 안 됨", async () => {
    const res1 = await post({ ...validInput(), nickname: "" });
    expect(res1.status).toBe(400);
    expect(await res1.json()).toEqual({ error: "INVALID_NICKNAME", message: "부를 이름을 1~10자로 적어 주세요." });

    const v = validInput();
    const res2 = await post({ ...v, answers: v.answers.slice(1) });
    expect(await res2.json()).toEqual({ error: "INVALID_ANSWERS", message: "답하지 않은 질문이 있어요." });

    const res3 = await post({ ...v, answers: v.answers.map((a, i) => (i === 0 ? { ...a, note: "가".repeat(41) } : a)) });
    expect(await res3.json()).toEqual({ error: "NOTE_TOO_LONG", message: "한마디는 40자까지 적을 수 있어요." });

    expect(await db.select().from(results)).toHaveLength(0);
  });

  test("JSON이 아니면 400 INVALID_ANSWERS", async () => {
    const res = await post("{oops", true);
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("INVALID_ANSWERS");
  });

  test("DB가 실패하면 500 SERVER_ERROR와 안내 문구", async () => {
    const broken = createResultHandler(async () => {
      throw new Error("db down");
    });
    const res = await broken(new Request("http://localhost/api/results", { method: "POST", body: JSON.stringify(validInput()) }));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "SERVER_ERROR",
      message: "저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.",
    });
  });
});

describe("초대 연결 (F-12, A-01 invitedByShareCode)", () => {
  test("T-21 초대한 결과가 있으면 invited_by를 저장하고 비교 짝(invite) 1줄, pairedWith에 초대한 번호", async () => {
    const haneul = await (await post(validInput("하늘"))).json();
    const res = await post({ ...validInput("별"), invitedByShareCode: haneul.shareCode });
    expect(res.status).toBe(201);
    const byeol = await res.json();
    expect(byeol.pairedWith).toEqual([haneul.shareCode]);

    const [h] = await db.select().from(results).where(eq(results.shareCode, haneul.shareCode));
    const [b] = await db.select().from(results).where(eq(results.shareCode, byeol.shareCode));
    expect(b.invitedByResultId).toBe(h.id);
    const pairs = await db.select().from(resultPairs);
    expect(pairs).toHaveLength(1);
    expect(pairs[0].madeBy).toBe("invite");
    expect([pairs[0].resultAId, pairs[0].resultBId].sort()).toEqual([h.id, b.id].sort());
    expect(pairs[0].resultAId < pairs[0].resultBId).toBe(true);
  });

  test("T-45 초대한 결과가 없으면(지워짐) 저장은 되고 pairedWith는 빈 목록, 짝 없음", async () => {
    const res = await post({ ...validInput("별"), invitedByShareCode: "zzzzzzzzzzzz" });
    expect(res.status).toBe(201);
    expect((await res.json()).pairedWith).toEqual([]);
    expect(await db.select().from(resultPairs)).toHaveLength(0);
    const [b] = await db.select().from(results);
    expect(b.invitedByResultId).toBeNull();
  });
});
