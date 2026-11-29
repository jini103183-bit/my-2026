import { QUESTIONS, type Part } from "@/content/questions";
import { resolveAnswers, type ResultView } from "@/lib/result-view";

// 내 AI에게 더 물어보기 프롬프트 (docs/기능명세서.md F-15, 질문_초안.md 3항)
// 닉네임, 결과 번호, 링크는 넣지 않는다.

const INTRO = "나는 연말을 맞아 올해, 내년, 그리고 나라는 사람에 대한 질문 25개에 답했어. 내 답은 아래와 같아.";
const ASK = [
  "이 답을 바탕으로",
  "1) 올해의 나를 세 문장으로 정리해 주고,",
  "2) 내 성향에서 내가 미처 알아채지 못했을 것 같은 점을 하나 짚어 주고,",
  "3) 내년의 나에게 보내는 짧고 따뜻한 편지를 써 줘.",
  "말투는 다정하지만 과장하지 않게, 반말로 써 줘.",
];
const PART_HEAD: Record<Part, string> = { year: "[올해]", next: "[내년]", me: "[나라는 사람]" };

export function buildPrompt(r: ResultView): string {
  const answers = resolveAnswers(r);
  const section = (part: Part) => [
    PART_HEAD[part],
    ...QUESTIONS.filter((q) => q.part === part).flatMap((q) => {
      const a = answers.get(q.key);
      if (!a) return [];
      const note = a.note.trim() ? ` ("${a.note.trim()}")` : "";
      return [`- ${q.promptLabel}: ${a.choices.map((c) => c.label).join(", ")}${note}`];
    }),
  ];
  return [INTRO, "", ...section("year"), "", ...section("next"), "", ...section("me"), "", ...ASK].join("\n");
}
