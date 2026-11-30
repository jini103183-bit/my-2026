import { describe, expect, test } from "vitest";
import { compareResults, DIFF_MAX } from "@/lib/compare";
import { FAKE_BYEOL, FAKE_DAL, FAKE_HANEUL } from "@/lib/fake-results";
import type { ResultView } from "@/lib/result-view";

describe("compareResults (F-13)", () => {
  const c = compareResults(FAKE_HANEUL, FAKE_BYEOL);

  test("같은 질문에서 둘 다 고른 것: 질문 순서대로, 겹친 선택지만", () => {
    expect(c.same).toEqual([
      { questionKey: "y01_word", choiceKeys: ["c01"] }, // 성장
      { questionKey: "y09_temp", choiceKeys: ["c04"] }, // 포근함
      { questionKey: "m14_value", choiceKeys: ["c09"] }, // 배려
      { questionKey: "n16_bag", choiceKeys: ["c03"] }, // 필름 카메라
      { questionKey: "n17_try", choiceKeys: ["c01"] }, // 긴 여행
    ]);
  });

  test("서로 다른 것: 하나도 안 겹친 질문, 질문 순서대로 최대 3개", () => {
    expect(DIFF_MAX).toBe(3);
    expect(c.diffs).toEqual([
      { questionKey: "y02_self", a: ["c02"], b: ["c07"] },
      { questionKey: "y03_support", a: ["c01"], b: ["c06", "c04"] },
      { questionKey: "y04_myself", a: ["c06"], b: ["c03"] },
    ]);
  });

  test("T-46 하나도 안 겹치면 same은 빈 목록, diffs는 3개", () => {
    const none = compareResults(FAKE_HANEUL, FAKE_DAL);
    expect(none.same).toEqual([]);
    expect(none.diffs).toHaveLength(3);
  });

  test("모르는 선택지 번호는 무시하고, 한쪽만 답한 질문은 어디에도 넣지 않는다", () => {
    const b: ResultView = {
      ...FAKE_BYEOL,
      answers: FAKE_BYEOL.answers
        .filter((x) => x.questionKey !== "y02_self")
        .map((x) => (x.questionKey === "y01_word" ? { ...x, choiceKeys: ["c01", "c99"] } : x)),
    };
    const r = compareResults(FAKE_HANEUL, b);
    expect(r.same[0]).toEqual({ questionKey: "y01_word", choiceKeys: ["c01"] });
    expect(r.diffs.map((d) => d.questionKey)).not.toContain("y02_self");
  });

  test("같은 결과끼리면 고른 답이 있는 모든 질문이 same (직접 쓰기 25번은 비교하지 않음)", () => {
    expect(compareResults(FAKE_HANEUL, FAKE_HANEUL).same).toHaveLength(24);
  });

  test("한마디만 쓴 질문은 same에도 diffs에도 넣지 않는다", () => {
    const b: ResultView = { ...FAKE_BYEOL, answers: FAKE_BYEOL.answers.map((x) => (x.questionKey === "y02_self" ? { ...x, choiceKeys: [], note: "말로 다 못 해" } : x)) };
    const r = compareResults(FAKE_HANEUL, b);
    expect(r.same.map((s) => s.questionKey)).not.toContain("y02_self");
    expect(r.diffs.map((d) => d.questionKey)).not.toContain("y02_self");
  });
});
