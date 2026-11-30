import { QUESTIONS } from "@/content/questions";
import type { ResultInput } from "@/lib/validate";

/** 25개 질문 모두 첫 번째 선택지를 고른 정상 입력. 직접 쓰기 질문(25번)은 한마디로 답한다 */
export function validInput(nickname = "별"): ResultInput {
  return {
    nickname,
    answers: QUESTIONS.map((q) =>
      q.choices.length > 0
        ? { questionKey: q.key, choiceKeys: [q.choices[0].key], note: "" }
        : { questionKey: q.key, choiceKeys: [], note: "새해 복 많이 받아" },
    ),
  };
}
