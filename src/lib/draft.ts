import { OPTION_QUESTIONS } from "@/content/questions";
import { WORDS } from "@/content/words";

// 답하는 중인 상태 (docs/plan.md Task 4 Interfaces)
export type WordSlot = "thisYear" | "nextYear";

export type Draft = {
  nickname: string;
  step: number;
  wordsThisYear: string[];
  wordsNextYear: string[];
  answers: Record<string, { optionKey: string; note: string }>;
};

export type Step =
  | { kind: "words"; slot: WordSlot; need: 5 | 3 }
  | { kind: "option"; questionKey: string };

/** 질문 화면 순서: 올해 단어 5개 → 보기 질문 8개 → 내년 단어 3개 (총 10단계) */
export const STEPS: Step[] = [
  { kind: "words", slot: "thisYear", need: 5 },
  ...OPTION_QUESTIONS.map((q): Step => ({ kind: "option", questionKey: q.key })),
  { kind: "words", slot: "nextYear", need: 3 },
];

const NEED: Record<WordSlot, number> = { thisYear: 5, nextYear: 3 };
const FIELD = { thisYear: "wordsThisYear", nextYear: "wordsNextYear" } as const;
const WORD_SET: ReadonlySet<string> = new Set(WORDS);

export function emptyDraft(nickname: string): Draft {
  return { nickname, step: 0, wordsThisYear: [], wordsNextYear: [], answers: {} };
}

export function wordsOf(d: Draft, slot: WordSlot): string[] {
  return d[FIELD[slot]];
}

/** 단어를 고르거나 뺀다. 이미 다 골랐으면 FULL로 거절하고 그대로 돌려준다. */
export function toggleWord(d: Draft, slot: WordSlot, word: string): { draft: Draft; error: null | "FULL" } {
  if (!WORD_SET.has(word)) return { draft: d, error: null };
  const current = wordsOf(d, slot);
  if (current.includes(word)) {
    return { draft: { ...d, [FIELD[slot]]: current.filter((w) => w !== word) }, error: null };
  }
  if (current.length >= NEED[slot]) return { draft: d, error: "FULL" };
  return { draft: { ...d, [FIELD[slot]]: [...current, word] }, error: null };
}

/** 지금 단계에서 [다음]을 눌러도 되는지 */
export function canGoNext(d: Draft): boolean {
  const step = STEPS[d.step];
  if (!step) return false;
  if (step.kind === "words") return wordsOf(d, step.slot).length === step.need;
  return d.answers[step.questionKey] !== undefined;
}
