import { describe, expect, test } from "vitest";
import { OPTION_QUESTIONS } from "@/content/questions";
import { WORDS } from "@/content/words";
import { STEPS, canGoNext, emptyDraft, toggleWord, type Draft } from "@/lib/draft";

const five = WORDS.slice(0, 5);

function withWords(slot: "thisYear" | "nextYear", words: readonly string[]): Draft {
  let d = emptyDraft("별");
  for (const w of words) d = toggleWord(d, slot, w).draft;
  return d;
}

describe("STEPS (질문 화면 순서)", () => {
  test("10단계: 올해 단어 5개 → 보기 질문 8개 → 내년 단어 3개", () => {
    expect(STEPS).toHaveLength(10);
    expect(STEPS[0]).toEqual({ kind: "words", slot: "thisYear", need: 5 });
    expect(STEPS.slice(1, 9)).toEqual(OPTION_QUESTIONS.map((q) => ({ kind: "option", questionKey: q.key })));
    expect(STEPS[9]).toEqual({ kind: "words", slot: "nextYear", need: 3 });
  });
});

describe("emptyDraft", () => {
  test("닉네임만 있고 1단계에서 시작한다", () => {
    expect(emptyDraft("별")).toEqual({ nickname: "별", step: 0, wordsThisYear: [], wordsNextYear: [], answers: {} });
  });
});

describe("toggleWord (F-03)", () => {
  test("5개까지 순서대로 추가된다", () => {
    expect(withWords("thisYear", five).wordsThisYear).toEqual([...five]);
  });

  test("6번째는 FULL로 거절하고 목록은 그대로", () => {
    const d = withWords("thisYear", five);
    const r = toggleWord(d, "thisYear", WORDS[5]);
    expect(r.error).toBe("FULL");
    expect(r.draft.wordsThisYear).toEqual([...five]);
  });

  test("이미 고른 단어를 다시 누르면 빠진다", () => {
    const d = withWords("thisYear", five);
    const r = toggleWord(d, "thisYear", WORDS[2]);
    expect(r.error).toBeNull();
    expect(r.draft.wordsThisYear).toEqual([WORDS[0], WORDS[1], WORDS[3], WORDS[4]]);
  });

  test("가득 찼어도 이미 고른 단어 빼기는 된다", () => {
    expect(toggleWord(withWords("thisYear", five), "thisYear", WORDS[0]).error).toBeNull();
  });

  test("내년 단어는 3개까지", () => {
    const d = withWords("nextYear", WORDS.slice(0, 3));
    expect(toggleWord(d, "nextYear", WORDS[3]).error).toBe("FULL");
  });

  test("원래 draft를 바꾸지 않는다", () => {
    const d = emptyDraft("별");
    toggleWord(d, "thisYear", WORDS[0]);
    expect(d.wordsThisYear).toEqual([]);
  });

  test("목록에 없는 단어는 무시한다", () => {
    expect(toggleWord(emptyDraft("별"), "thisYear", "행운").draft.wordsThisYear).toEqual([]);
  });
});

describe("canGoNext", () => {
  test("올해 단어 4개면 false, 5개면 true", () => {
    expect(canGoNext(withWords("thisYear", WORDS.slice(0, 4)))).toBe(false);
    expect(canGoNext(withWords("thisYear", five))).toBe(true);
  });

  test("내년 단어 단계에서는 3개여야 true", () => {
    const d = { ...withWords("nextYear", WORDS.slice(0, 2)), step: 9 };
    expect(canGoNext(d)).toBe(false);
    expect(canGoNext({ ...withWords("nextYear", WORDS.slice(0, 3)), step: 9 })).toBe(true);
  });
});
