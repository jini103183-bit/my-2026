import { describe, expect, test } from "vitest";
import { addSixMonths } from "@/server/dates";

// 자동 삭제 날짜 = 만든 때 + 6개월 (권한정책.md, T-72, Review Focus 5)
describe("addSixMonths", () => {
  test("T-72 2026-12-20 → 2027-06-20 (한국 시간 기준 같은 시각)", () => {
    expect(addSixMonths(new Date("2026-12-20T21:14:00+09:00")).toISOString()).toBe(
      new Date("2027-06-20T21:14:00+09:00").toISOString(),
    );
  });

  test("그 달에 같은 날이 없으면 그 달 마지막 날: 2026-08-31 → 2027-02-28", () => {
    expect(addSixMonths(new Date("2026-08-31T10:00:00+09:00")).toISOString()).toBe(
      new Date("2027-02-28T10:00:00+09:00").toISOString(),
    );
  });

  test("윤년: 2027-08-31 → 2028-02-29", () => {
    expect(addSixMonths(new Date("2027-08-31T10:00:00+09:00")).toISOString()).toBe(
      new Date("2028-02-29T10:00:00+09:00").toISOString(),
    );
  });

  test("한국 시간으로 날짜가 바뀌는 새벽: 2026-12-31 01:00 KST → 2027-06-30 01:00 KST", () => {
    expect(addSixMonths(new Date("2026-12-31T01:00:00+09:00")).toISOString()).toBe(
      new Date("2027-06-30T01:00:00+09:00").toISOString(),
    );
  });

  test("원래 날짜를 바꾸지 않는다", () => {
    const d = new Date("2026-12-20T00:00:00Z");
    addSixMonths(d);
    expect(d.toISOString()).toBe("2026-12-20T00:00:00.000Z");
  });
});
