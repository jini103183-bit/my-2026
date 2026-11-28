import { QUESTIONS } from "@/content/questions";
import type { ResultInput } from "@/lib/validate";

/** 20개 질문 모두 첫 번째 선택지를 고른 정상 입력 */
export function validInput(nickname = "별"): ResultInput {
  return {
    nickname,
    answers: QUESTIONS.map((q) => ({ questionKey: q.key, choiceKeys: [q.choices[0].key], note: "" })),
  };
}
