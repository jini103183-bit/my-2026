import { describe, expect, test } from "vitest";
import { decideView } from "@/lib/view";

const mine = { shareCode: "k3x9q7m2vt8p", ownerToken: "tok" };

describe("decideView (F-08 결과 화면 종류)", () => {
  test("열린 결과 = 이 폰의 내 결과 → ③-가", () => {
    expect(decideView("k3x9q7m2vt8p", mine)).toBe("mine");
  });

  test("열린 결과 ≠ 내 결과, 이 폰에 내 결과 있음 → ③-나", () => {
    expect(decideView("p8w2n5c1za6r", mine)).toBe("other-with-mine");
  });

  test("이 폰에 내 결과 없음 → ③-다", () => {
    expect(decideView("k3x9q7m2vt8p", null)).toBe("other-only");
  });
});
