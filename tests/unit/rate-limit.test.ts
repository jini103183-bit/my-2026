import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { LIMITS, checkRate, clientKey, resetRateLimitsForTest, withRateLimit } from "@/server/rate-limit";

beforeEach(() => resetRateLimitsForTest());
afterEach(() => vi.unstubAllEnvs());

describe("checkRate (1분 창)", () => {
  test("한도까지 true, 넘으면 false, 1분 지나면 다시 true", () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 60; i++) expect(checkRate("ip:read", 60, 60_000, t0 + i)).toBe(true);
    expect(checkRate("ip:read", 60, 60_000, t0 + 100)).toBe(false);
    expect(checkRate("ip:read", 60, 60_000, t0 + 60_001)).toBe(true);
  });

  test("키마다 따로 센다", () => {
    expect(checkRate("a", 1, 60_000, 0)).toBe(true);
    expect(checkRate("a", 1, 60_000, 1)).toBe(false);
    expect(checkRate("b", 1, 60_000, 1)).toBe(true);
  });
});

describe("한도 (docs/plan.md Task 19)", () => {
  test("불러오기 1분 60번, 저장 10번, 나머지 30번", () => {
    expect(LIMITS).toEqual({ read: 60, save: 10, other: 30 });
  });
});

describe("clientKey", () => {
  test("x-forwarded-for의 첫 값", () => {
    expect(clientKey(new Request("http://x", { headers: { "x-forwarded-for": "1.2.3.4, 10.0.0.1" } }))).toBe("1.2.3.4");
  });
  test("없으면 local", () => {
    expect(clientKey(new Request("http://x"))).toBe("local");
  });
});

describe("withRateLimit", () => {
  const ok = async () => Response.json({ ok: true });
  const req = () => new Request("http://x", { headers: { "x-forwarded-for": "9.9.9.9" } });

  test("T-50 저장은 1분에 10번, 11번째는 429와 안내 문구", async () => {
    const h = withRateLimit("save", ok);
    for (let i = 0; i < 10; i++) expect((await h(req())).status).toBe(200);
    const res = await h(req());
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: "TOO_MANY_REQUESTS", message: "잠시 후 다시 시도해 주세요." });
  });

  test("T-63 없는 번호를 계속 불러오면 404 다음 429", async () => {
    const notFound = async () => Response.json({ error: "NOT_FOUND" }, { status: 404 });
    const h = withRateLimit("read", notFound);
    const statuses: number[] = [];
    for (let i = 0; i < 61; i++) statuses.push((await h(req())).status);
    expect(statuses.slice(0, 60).every((s) => s === 404)).toBe(true);
    expect(statuses[60]).toBe(429);
  });

  test("RATE_LIMIT_SCALE로 한도를 늘릴 수 있다(내 컴퓨터 테스트 서버용)", async () => {
    vi.stubEnv("RATE_LIMIT_SCALE", "3");
    const h = withRateLimit("save", ok);
    for (let i = 0; i < 30; i++) expect((await h(req())).status).toBe(200);
    expect((await h(req())).status).toBe(429);
  });

  test("다른 인자(경로 값)도 그대로 넘긴다", async () => {
    const h = withRateLimit("read", async (_r: Request, code: string) => Response.json({ code }));
    expect(await (await h(req(), "abc")).json()).toEqual({ code: "abc" });
  });
});
