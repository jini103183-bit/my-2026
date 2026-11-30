import { describe, expect, test } from "vitest";
import { QUESTIONS } from "@/content/questions";
import {
  MAX_CHOICES,
  NOTE_MAX,
  STEPS,
  canGoNext,
  emptyDraft,
  nextStep,
  prevStep,
  setNote,
  skipQuestion,
  stepLabel,
  toggleChoice,
  type Draft,
} from "@/lib/draft";

const q1 = QUESTIONS[0];
const keys = q1.choices.map((c) => c.key);

function pick(d: Draft, qKey: string, choiceKeys: string[]): Draft {
  for (const k of choiceKeys) d = toggleChoice(d, qKey, k).draft;
  return d;
}

describe("STEPS (질문 화면 순서)", () => {
  test("28칸: 카드 1 → 올해의 기록 10 → 카드 2 → 나를 이해하는 시간 5 → 카드 3 → 내년의 약속 10", () => {
    const asQ = (qs: typeof QUESTIONS) => qs.map((q) => ({ kind: "question", questionKey: q.key }));
    expect(STEPS).toHaveLength(28);
    expect(STEPS[0]).toEqual({ kind: "chapter", part: "year" });
    expect(STEPS.slice(1, 11)).toEqual(asQ(QUESTIONS.slice(0, 10)));
    expect(STEPS[11]).toEqual({ kind: "chapter", part: "me" });
    expect(STEPS.slice(12, 17)).toEqual(asQ(QUESTIONS.slice(10, 15)));
    expect(STEPS[17]).toEqual({ kind: "chapter", part: "next" });
    expect(STEPS.slice(18)).toEqual(asQ(QUESTIONS.slice(15)));
  });
});

describe("emptyDraft", () => {
  test("닉네임만 있고 답은 비어 있다", () => {
    expect(emptyDraft("별")).toEqual({ nickname: "별", step: 0, answers: {} });
  });
});

describe("toggleChoice (F-03, F-04)", () => {
  test("최대 3개", () => {
    expect(MAX_CHOICES).toBe(3);
  });

  test("3개까지 고른 순서대로 들어간다", () => {
    expect(pick(emptyDraft("별"), q1.key, keys.slice(0, 3)).answers[q1.key].choiceKeys).toEqual(keys.slice(0, 3));
  });

  test("4번째는 FULL로 거절하고 그대로", () => {
    const d = pick(emptyDraft("별"), q1.key, keys.slice(0, 3));
    const r = toggleChoice(d, q1.key, keys[3]);
    expect(r.error).toBe("FULL");
    expect(r.draft.answers[q1.key].choiceKeys).toEqual(keys.slice(0, 3));
  });

  test("이미 고른 것을 다시 누르면 빠진다 (가득 찼어도)", () => {
    const d = pick(emptyDraft("별"), q1.key, keys.slice(0, 3));
    const r = toggleChoice(d, q1.key, keys[1]);
    expect(r.error).toBeNull();
    expect(r.draft.answers[q1.key].choiceKeys).toEqual([keys[0], keys[2]]);
  });

  test("다른 질문의 선택지나 없는 질문은 무시한다", () => {
    const other = QUESTIONS[2].choices[0].key;
    const d = emptyDraft("별");
    expect(toggleChoice(d, q1.key, `${other}_x`).draft).toBe(d);
    expect(toggleChoice(d, "zz99_none", keys[0]).draft).toBe(d);
  });

  test("원래 draft를 바꾸지 않는다", () => {
    const d = emptyDraft("별");
    toggleChoice(d, q1.key, keys[0]);
    expect(d.answers).toEqual({});
  });

  test("한마디는 그대로 둔다", () => {
    const d: Draft = { ...emptyDraft("별"), answers: { [q1.key]: { choiceKeys: [keys[0]], note: "첫눈 온 날" } } };
    expect(toggleChoice(d, q1.key, keys[1]).draft.answers[q1.key].note).toBe("첫눈 온 날");
  });
});

describe("canGoNext", () => {
  test("장 넘김 카드 칸은 항상 true", () => {
    expect(canGoNext({ ...emptyDraft("별"), step: 0 })).toBe(true);
    expect(canGoNext({ ...emptyDraft("별"), step: 11 })).toBe(true);
  });

  test("질문 칸은 0개면 false, 1개면 true", () => {
    const d = { ...emptyDraft("별"), step: 1 };
    expect(canGoNext(d)).toBe(false);
    expect(canGoNext(pick(d, q1.key, [keys[0]]))).toBe(true);
  });

  test("다 빼서 0개가 되면 다시 false", () => {
    const d = pick({ ...emptyDraft("별"), step: 1 }, q1.key, [keys[0], keys[0]]);
    expect(canGoNext(d)).toBe(false);
  });
});

describe("stepLabel", () => {
  test("장별 순서와 개수, 장 넘김 카드는 null", () => {
    expect(stepLabel(1)).toEqual({ part: "year", index: 1, total: 10 });
    expect(stepLabel(10)).toEqual({ part: "year", index: 10, total: 10 });
    expect(stepLabel(12)).toEqual({ part: "me", index: 1, total: 5 });
    expect(stepLabel(16)).toEqual({ part: "me", index: 5, total: 5 });
    expect(stepLabel(18)).toEqual({ part: "next", index: 1, total: 10 });
    expect(stepLabel(27)).toEqual({ part: "next", index: 10, total: 10 });
    expect(stepLabel(0)).toBeNull();
    expect(stepLabel(11)).toBeNull();
    expect(stepLabel(17)).toBeNull();
  });
});

describe("setNote (F-05)", () => {
  test("최대 40자", () => {
    expect(NOTE_MAX).toBe(40);
  });

  test("한마디를 저장하고 고른 답은 그대로 둔다", () => {
    const d = pick(emptyDraft("별"), q1.key, [keys[0]]);
    const r = setNote(d, q1.key, "제주 한 달 살기!");
    expect(r.error).toBeNull();
    expect(r.draft.answers[q1.key]).toEqual({ choiceKeys: [keys[0]], note: "제주 한 달 살기!" });
  });

  test("41자면 40자로 자르고 TOO_LONG", () => {
    const r = setNote(emptyDraft("별"), q1.key, "가".repeat(41));
    expect(r.error).toBe("TOO_LONG");
    expect(r.draft.answers[q1.key].note).toBe("가".repeat(40));
  });

  test("이모지도 한 글자로 센다", () => {
    expect(setNote(emptyDraft("별"), q1.key, "❄".repeat(40)).error).toBeNull();
  });

  test("빈 문자열도 된다", () => {
    expect(setNote(emptyDraft("별"), q1.key, "").draft.answers[q1.key]).toEqual({ choiceKeys: [], note: "" });
  });

  test("고르지 않고 한마디만 적어도 넘어갈 수 있다 (공백뿐이면 안 됨)", () => {
    const r = setNote(emptyDraft("별"), q1.key, "먼저 적기");
    expect(r.draft.answers[q1.key]).toEqual({ choiceKeys: [], note: "먼저 적기" });
    expect(canGoNext({ ...r.draft, step: 1 })).toBe(true);
    expect(canGoNext({ ...setNote(emptyDraft("별"), q1.key, "   ").draft, step: 1 })).toBe(false);
  });

  test("없는 질문은 무시한다", () => {
    const d = emptyDraft("별");
    expect(setNote(d, "zz99_none", "x").draft).toBe(d);
  });
});

describe("nextStep / prevStep (F-06)", () => {
  test("다음 칸으로 가고, 10번 다음은 장 넘김 카드 2", () => {
    expect(nextStep(0)).toBe(1);
    expect(nextStep(10)).toBe(11);
    expect(nextStep(11)).toBe(12);
  });

  test("마지막(25번) 다음은 그대로", () => {
    expect(nextStep(27)).toBe(27);
  });

  test("이전은 장 넘김 카드를 건너뛴다: 11번(칸 12) → 10번(칸 10)", () => {
    expect(prevStep(12)).toBe(10);
    expect(prevStep(5)).toBe(4);
  });

  test("1번(칸 1)과 카드 1(칸 0)에서는 이전으로 가지 않는다", () => {
    expect(prevStep(1)).toBe(1);
    expect(prevStep(0)).toBe(0);
  });

  test("장 넘김 카드 2(칸 11)에서 이전은 10번", () => {
    expect(prevStep(11)).toBe(10);
  });
});

describe("skipQuestion (이 질문은 건너뛸래요)", () => {
  test("고른 것과 한마디를 비운다", () => {
    const d = setNote(pick({ ...emptyDraft("별"), step: 1 }, q1.key, [keys[0]]), q1.key, "메모").draft;
    expect(skipQuestion(d, q1.key).answers[q1.key]).toEqual({ choiceKeys: [], note: "" });
  });
});
