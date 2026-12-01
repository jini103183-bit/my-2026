import { describe, expect, test } from "vitest";
import { FAKE_HANEUL } from "@/lib/fake-results";
import { buildLetter } from "@/lib/letter";
import type { ResultView } from "@/lib/result-view";

const withAnswer = (r: ResultView, questionKey: string, choiceKeys: string[], note = ""): ResultView => ({
  ...r,
  answers: r.answers.map((a) => (a.questionKey === questionKey ? { questionKey, choiceKeys, note } : a)),
});

describe("buildLetter (F-09)", () => {
  const letter = buildLetter(FAKE_HANEUL);

  test("받는 사람은 닉네임, 보내는 사람은 '나의 2026', 네 문단", () => {
    expect(letter.to).toBe("하늘");
    expect(letter.from).toBe("나의 2026");
    expect(letter.paragraphs).toHaveLength(4);
  });

  test("첫 문장은 1번 문장 틀에 고른 단어 두 개를 끼운 것", () => {
    const s = letter.paragraphs[0][0];
    expect(s.text).toBe("올해를 성장과 롤러코스터로 기억하는 너는, 누구보다 진하게 한 해를 지나왔어.");
    expect(s.marks).toEqual(["성장", "롤러코스터"]);
  });

  test("한 페이지 분량: 장마다 고른 답 문장 3개 + 맺는 문장 1개", () => {
    expect(letter.paragraphs.map((p) => p.map((s) => s.questionKey))).toEqual([
      ["y01_word", "y03_support", "y05_scene", "closing-1"],
      ["y06_tired", "y07_newme", "y10_sentence", "closing-2"],
      ["m11_energy", "m13_drain", "m14_value", "closing-3"],
      ["n17_try", "n21_hope", "n22_allow", "closing-4"],
    ]);
    expect(letter.paragraphs[0].at(-1)!.text).toBe("그 모든 장면이 모여 지금의 네가 됐어.");
  });

  test("마지막은 25번 노래로 맺는다: 고른 노래 → 직접 적은 노래 → 기본 문장", () => {
    const picked = withAnswer(FAKE_HANEUL, "n25_song", ["c02"]);
    expect(buildLetter(picked).paragraphs[3].at(-1)).toEqual({
      questionKey: "closing-4", text: "2027년 1월 1일 0시엔 이 노래로 시작하자. ♪ 백예린 - Rest", marks: ["백예린 - Rest"],
    });
    // 하늘은 고르지 않고 직접 적었다
    expect(letter.paragraphs[3].at(-1)!.text).toBe("2027년 1월 1일 0시엔 이 노래로 시작하자. ♪ 다 괜찮아질 거야");
    const skipped = withAnswer(FAKE_HANEUL, "n25_song", []);
    expect(buildLetter(skipped).paragraphs[3].at(-1)!.text).toBe("2027년, 너의 첫 장이 따뜻하기를.");
  });

  test("보기 질문은 고른 보기의 코멘트, 한마디는 그 문장에 붙는다", () => {
    const s = letter.paragraphs[3][0];
    expect(s.text).toBe("내년엔 멀리 떠나 보자. 돌아올 곳이 있으니까.");
    expect(s.marks).toEqual(["긴 여행"]);
    expect(s.note).toBe("제주 한 달 살기!");
  });

  test("T-82 여러 개를 고르면 처음 고른 보기의 코멘트 ('더 용감한 나' → '덜 애쓰는 나' 순서)", () => {
    const r = withAnswer(FAKE_HANEUL, "n21_hope", ["c02", "c01"]);
    const s = buildLetter(r).paragraphs[3][1];
    expect(s.text).toBe("용기는 겁이 없는 게 아니라 겁나도 하는 거래.");
    expect(s.marks).toEqual(["더 용감한 나", "덜 애쓰는 나"]);
  });

  test("T-83 모르는 선택지 번호만 있는 질문은 문장 없이 건너뛴다", () => {
    const r = withAnswer(FAKE_HANEUL, "y03_support", ["c99"]);
    const keys = buildLetter(r).paragraphs[0].map((s) => s.questionKey);
    expect(keys).toEqual(["y01_word", "y05_scene", "closing-1"]);
  });

  test("T-83 모르는 번호가 섞여 있으면 아는 것만 쓴다", () => {
    const r = withAnswer(FAKE_HANEUL, "y01_word", ["c99", "c01"]);
    expect(buildLetter(r).paragraphs[0][0].marks).toEqual(["성장"]);
  });

  test("모르는 질문 번호의 답은 무시한다", () => {
    const r = { ...FAKE_HANEUL, answers: [...FAKE_HANEUL.answers, { questionKey: "zz99_old", choiceKeys: ["c01"], note: "" }] };
    expect(() => buildLetter(r)).not.toThrow();
  });

  test("한마디만 쓴 질문은 편지 문장 없이 건너뛴다", () => {
    const r = { ...FAKE_HANEUL, answers: FAKE_HANEUL.answers.map((a) => (a.questionKey === "y03_support" ? { ...a, choiceKeys: [], note: "말로 다 못 해" } : a)) };
    expect(buildLetter(r).paragraphs[0].map((s) => s.questionKey)).not.toContain("y03_support");
  });
});
