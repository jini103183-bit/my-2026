import { PART_ORDER, QUESTIONS, questionByKey, type Part } from "@/content/questions";
import { limitLength } from "@/lib/text";

// 답하는 중인 상태 (docs/plan.md Task 4 Interfaces)
export const MAX_CHOICES = 3;
export const NOTE_MAX = 40;

export type Answer = { choiceKeys: string[]; note: string };

export type Draft = {
  nickname: string;
  step: number;
  answers: Record<string, Answer>;
};

export type Step = { kind: "chapter"; part: Part } | { kind: "question"; questionKey: string };

const asSteps = (part: Part): Step[] => [
  { kind: "chapter", part },
  ...QUESTIONS.filter((q) => q.part === part).map((q): Step => ({ kind: "question", questionKey: q.key })),
];

/** 질문 화면 순서: 카드 1 → 올해의 기록 10 → 카드 2 → 나를 이해하는 시간 5 → 카드 3 → 내년의 약속 10 (28칸) */
export const STEPS: Step[] = PART_ORDER.flatMap(asSteps);

export function emptyDraft(nickname: string): Draft {
  return { nickname, step: 0, answers: {} };
}

export function choicesOf(d: Draft, questionKey: string): string[] {
  return d.answers[questionKey]?.choiceKeys ?? [];
}

/** 선택지를 고르거나 뺀다. 이미 3개면 FULL로 거절하고 그대로 돌려준다. */
export function toggleChoice(
  d: Draft,
  questionKey: string,
  choiceKey: string,
): { draft: Draft; error: null | "FULL" } {
  const q = questionByKey(questionKey);
  if (!q || !q.choices.some((c) => c.key === choiceKey)) return { draft: d, error: null };

  const prev = d.answers[questionKey] ?? { choiceKeys: [], note: "" };
  let choiceKeys: string[];
  if (prev.choiceKeys.includes(choiceKey)) {
    choiceKeys = prev.choiceKeys.filter((k) => k !== choiceKey);
  } else if (prev.choiceKeys.length >= MAX_CHOICES) {
    return { draft: d, error: "FULL" };
  } else {
    choiceKeys = [...prev.choiceKeys, choiceKey];
  }
  return { draft: { ...d, answers: { ...d.answers, [questionKey]: { ...prev, choiceKeys } } }, error: null };
}

/** 한마디를 적는다 (F-05). 40자를 넘으면 40자로 자르고 TOO_LONG. 고른 답은 그대로 둔다. */
export function setNote(d: Draft, questionKey: string, note: string): { draft: Draft; error: null | "TOO_LONG" } {
  if (!questionByKey(questionKey)) return { draft: d, error: null };
  const { value, cut } = limitLength(note, NOTE_MAX);
  const prev = d.answers[questionKey] ?? { choiceKeys: [], note: "" };
  return {
    draft: { ...d, answers: { ...d.answers, [questionKey]: { ...prev, note: value } } },
    error: cut ? "TOO_LONG" : null,
  };
}

/** [이 질문은 건너뛸래요]: 고른 것과 한마디를 비우고 넘어간다 (영수증엔 PASS로 남는다) */
export function skipQuestion(d: Draft, questionKey: string): Draft {
  if (!questionByKey(questionKey)) return d;
  return { ...d, answers: { ...d.answers, [questionKey]: { choiceKeys: [], note: "" } } };
}

/** 지금 칸에서 [다음]/[펼치기]를 눌러도 되는지 */
export function canGoNext(d: Draft): boolean {
  const step = STEPS[d.step];
  if (!step) return false;
  if (step.kind === "chapter") return true;
  // 하나 이상 고르거나, 고르지 않았어도 한마디를 적었으면 넘어간다
  return choicesOf(d, step.questionKey).length > 0 || (d.answers[step.questionKey]?.note ?? "").trim() !== "";
}

/** 다음 칸. 마지막 칸에서는 그대로 (F-06) */
export function nextStep(step: number): number {
  return Math.min(step + 1, STEPS.length - 1);
}

/** 이전 칸. 장 넘김 카드는 건너뛰고, 1번 질문과 카드 1에서는 그대로 (F-06) */
export function prevStep(step: number): number {
  for (let i = step - 1; i >= 0; i--) if (STEPS[i].kind === "question") return i;
  return step;
}

/** 지금까지 지나온 질문 수 (진행 막대용, 0~25) */
export function questionsBefore(step: number): number {
  return STEPS.slice(0, step).filter((s) => s.kind === "question").length;
}

/** "올해 · 3 / 10" 라벨. 장 넘김 카드 칸은 null */
export function stepLabel(step: number): { part: Part; index: number; total: number } | null {
  const s = STEPS[step];
  if (!s || s.kind === "chapter") return null;
  const q = questionByKey(s.questionKey)!;
  const same = QUESTIONS.filter((x) => x.part === q.part);
  const index = same.findIndex((x) => x.key === q.key) + 1;
  return { part: q.part, index, total: same.length };
}
