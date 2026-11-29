import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { Db } from "@/db/client";
import { resultAnswers, resultPairs, results } from "@/db/schema";
import { validateResultInput } from "@/lib/validate";
import { expireHandler } from "@/server/handlers/expire";
import { createResult, deleteExpired, getResult } from "@/server/results";
import { createTestDb } from "../helpers/test-db";
import { validInput } from "../helpers/answers";

let db: Db;
const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date("2027-02-01T03:00:00+09:00");

async function saveAt(nickname: string, createdAt: Date, invitedBy?: string) {
  const v = validateResultInput({ ...validInput(nickname), ...(invitedBy ? { invitedByShareCode: invitedBy } : {}) });
  if (!v.ok) throw new Error("bad input");
  return createResult(db, v.data, createdAt);
}

beforeEach(async () => {
  db = await createTestDb();
});
afterEach(() => vi.unstubAllEnvs());

describe("deleteExpired (F-14 30일 뒤 자동 삭제)", () => {
  test("T-71 만료가 지난 것만 지우고, 그 답·짝도 함께, 지운 개수를 돌려준다", async () => {
    const old = await saveAt("하늘", new Date(NOW.getTime() - 31 * DAY)); // 어제 만료
    const fresh = await saveAt("별", new Date(NOW.getTime() - 29 * DAY), old.shareCode); // 내일 만료, 하늘과 짝
    expect(await deleteExpired(db, NOW)).toBe(1);
    expect(await getResult(db, old.shareCode)).toBeNull();
    expect(await getResult(db, fresh.shareCode)).not.toBeNull();
    expect(await db.select().from(results)).toHaveLength(1);
    expect(await db.select().from(resultAnswers)).toHaveLength(25);
    expect(await db.select().from(resultPairs)).toHaveLength(0);
  });

  test("만료 시각과 정확히 같으면 지운다", async () => {
    await saveAt("하늘", new Date(NOW.getTime() - 30 * DAY));
    expect(await deleteExpired(db, NOW)).toBe(1);
  });

  test("지울 게 없으면 0", async () => {
    await saveAt("하늘", NOW);
    expect(await deleteExpired(db, NOW)).toBe(0);
  });
});

describe("GET /api/cron/expire (서버만 아는 CRON_SECRET)", () => {
  const call = (auth?: string) =>
    expireHandler(async () => db, () => NOW)(
      new Request("http://localhost/api/cron/expire", { headers: auth ? { authorization: auth } : {} }),
    );

  test("비밀값이 맞으면 실행하고 지운 개수", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret-value");
    await saveAt("하늘", new Date(NOW.getTime() - 31 * DAY));
    const res = await call("Bearer s3cret-value");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ deleted: 1 });
  });

  test("비밀값이 없거나 틀리면 401, 아무것도 안 지운다", async () => {
    vi.stubEnv("CRON_SECRET", "s3cret-value");
    await saveAt("하늘", new Date(NOW.getTime() - 31 * DAY));
    expect((await call()).status).toBe(401);
    expect((await call("Bearer nope")).status).toBe(401);
    expect(await db.select().from(results)).toHaveLength(1);
  });

  test("서버에 CRON_SECRET이 설정되지 않았으면 누구도 실행할 수 없다", async () => {
    vi.stubEnv("CRON_SECRET", "");
    expect((await call("Bearer ")).status).toBe(401);
    expect((await call("Bearer undefined")).status).toBe(401);
  });
});
