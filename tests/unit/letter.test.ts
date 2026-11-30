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

  test("문단: ① 올해 1~5번 ② 올해 6~10번 ③ 내년 11·12·13·18·19번 ④ 나라는 사람 21~25번", () => {
    expect(letter.paragraphs.map((p) => p.map((s) => s.questionKey))).toEqual([
      ["y01_word", "y02_words", "y03_support", "y04_myself", "y05_scene"],
      ["y06_tired", "y07_newme", "y08_quit", "y09_temp", "y10_sentence"],
      ["n11_bag", "n12_try", "n13_place", "n18_say", "n19_season"],
      ["m21_energy", "m22_charge", "m23_drain", "m24_friends", "m25_value"],
    ]);
  });

  test("보기 질문은 고른 보기의 코멘트, 한마디는 그 문장에 붙는다", () => {
    const s = letter.paragraphs[2][1];
    expect(s.text).toBe("내년엔 멀리 떠나 보자. 돌아올 곳이 있으니까.");
    expect(s.marks).toEqual(["긴 여행"]);
    expect(s.note).toBe("제주 한 달 살기!");
  });

  test("T-82 여러 개를 고르면 처음 고른 보기의 코멘트 ('고마워' → '괜찮아' 순서)", () => {
    const r = withAnswer(FAKE_HANEUL, "y02_words", ["c04", "c01"]);
    const s = buildLetter(r).paragraphs[0][1];
    expect(s.text).toBe("고맙다는 말이 입에 붙은 해였다니, 좋은 사람들 곁에 있었구나.");
    expect(s.marks).toEqual(["고마워", "괜찮아"]);
  });

  test("T-83 모르는 선택지 번호만 있는 질문은 문장 없이 건너뛴다", () => {
    const r = withAnswer(FAKE_HANEUL, "y02_words", ["c99"]);
    const keys = buildLetter(r).paragraphs[0].map((s) => s.questionKey);
    expect(keys).toEqual(["y01_word", "y03_support", "y04_myself", "y05_scene"]);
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
    const r = { ...FAKE_HANEUL, answers: FAKE_HANEUL.answers.map((a) => (a.questionKey === "y02_words" ? { ...a, choiceKeys: [], note: "말로 다 못 해" } : a)) };
    expect(buildLetter(r).paragraphs[0].map((s) => s.questionKey)).not.toContain("y02_words");
  });
});
