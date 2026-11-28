import { describe, expect, test } from "vitest";
import { RETENTION_DAYS, expiresAtFrom } from "@/server/dates";

// 자동 삭제 날짜 = 만든 때 + 30일 (사용자 결정 2026-11-28, 권한정책.md, T-72)
describe("expiresAtFrom", () => {
  test("보관 기간은 30일", () => {
    expect(RETENTION_DAYS).toBe(30);
  });

  test("T-72 2026-12-20 21:14 → 2027-01-19 21:14 (같은 시각)", () => {
    expect(expiresAtFrom(new Date("2026-12-20T21:14:00+09:00")).toISOString()).toBe(
      new Date("2027-01-19T21:14:00+09:00").toISOString(),
    );
  });

  test("달이 바뀌어도 정확히 30일: 2027-01-31 → 2027-03-02", () => {
    expect(expiresAtFrom(new Date("2027-01-31T10:00:00+09:00")).toISOString()).toBe(
      new Date("2027-03-02T10:00:00+09:00").toISOString(),
    );
  });

  test("원래 날짜를 바꾸지 않는다", () => {
    const d = new Date("2026-12-20T00:00:00Z");
    expiresAtFrom(d);
    expect(d.toISOString()).toBe("2026-12-20T00:00:00.000Z");
  });
});
