import { questionByKey, type Choice, type Question } from "@/content/questions";

/** 결과 하나 (= docs/api_명세서.md A-02 응답) */
export type ResultView = {
  shareCode: string;
  nickname: string;
  answers: Array<{ questionKey: string; choiceKeys: string[]; note: string }>;
  createdAt: string;
  expiresAt: string;
};

export type ResolvedAnswer = { question: Question; choices: Choice[]; note: string };

/**
 * 결과의 답을 콘텐츠와 맞춰 본다. 모르는 질문, 모르는 선택지 번호는 건너뛰고(T-83),
 * 고른 것도 한마디도 없는 질문은 빼며(한마디만 쓴 답은 남긴다), 고른 순서는 지킨다.
 */
export function resolveAnswers(r: ResultView): Map<string, ResolvedAnswer> {
  const out = new Map<string, ResolvedAnswer>();
  for (const a of r.answers) {
    const question = questionByKey(a.questionKey);
    if (!question) continue;
    const choices = a.choiceKeys
      .map((k) => question.choices.find((c) => c.key === k))
      .filter((c): c is Choice => c !== undefined);
    if (choices.length === 0 && a.note.trim() === "") continue;
    out.set(question.key, { question, choices, note: a.note });
  }
  return out;
}
