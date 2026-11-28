import { QUESTIONS } from "@/content/questions";
import { resolveAnswers, type ResultView } from "@/lib/result-view";

// 대화 질문 3개 (docs/기능명세서.md F-10): 한마디를 적은 질문 먼저, 모자라면 질문 순서대로
export const TALK_COUNT = 3;

export function pickTalkQuestions(r: ResultView): string[] {
  const answers = resolveAnswers(r);
  const answered = QUESTIONS.filter((q) => answers.has(q.key));
  const withNote = answered.filter((q) => answers.get(q.key)!.note.trim() !== "");
  const rest = answered.filter((q) => !withNote.includes(q));
  return [...withNote, ...rest].slice(0, TALK_COUNT).map((q) => q.talk);
}
