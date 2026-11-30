import { QUESTIONS, type Part } from "@/content/questions";
import { resolveAnswers, type ResultView } from "@/lib/result-view";

// 내 AI에게 더 물어보기 프롬프트 (docs/기능명세서.md F-15, 질문_초안.md 3항)
// 요약이 아니라 새로운 관점에서 위로·충고·응원 중 하나를 받는다. 닉네임, 결과 번호, 링크는 넣지 않는다.

export type PromptTheme = "comfort" | "advice" | "cheer";

export const PROMPT_THEMES: { key: PromptTheme; label: string; desc: string }[] = [
  { key: "comfort", label: "위로받기", desc: "스스로에게 엄격했던 나를 다른 눈으로" },
  { key: "advice", label: "충고 듣기", desc: "내 답 속 패턴과 솔직한 한마디" },
  { key: "cheer", label: "응원받기", desc: "몰랐던 내 강점과 2027년의 응원" },
];

const INTRO = "나는 연말을 맞아 올해, 내년, 그리고 나라는 사람에 대한 질문 25개에 답했어. 내 답은 아래와 같아.";

const COMMON = [
  "내 답을 정리하거나 요약하지는 마. 내가 이미 아는 이야기 말고, 내가 미처 보지 못한 새로운 관점에서 이야기해 줘.",
];

const ASKS: Record<PromptTheme, string[]> = {
  comfort: [
    "[부탁: 위로]",
    "1) 내 답 속에서 내가 스스로에게 너무 엄격했거나 지쳐 보이는 부분을 하나 찾아, 전혀 다른 시선으로 다시 보게 해 줘.",
    "2) 오래 알고 지낸 다정한 친구처럼, 그 부분을 따뜻하게 위로해 줘.",
    "3) 오늘 밤 잠들기 전에 나에게 들려줄 한 문장으로 마무리해 줘.",
  ],
  advice: [
    "[부탁: 충고]",
    "1) 내 답들 사이에서 서로 부딪히거나 계속 반복되는 패턴을 하나 찾아 줘.",
    "2) 그 패턴을 바탕으로 2027년에 해 볼 만한 작고 구체적인 행동 3가지를 제안해 줘.",
    "3) 내가 듣기 싫어할 수도 있지만 꼭 필요한 말을 하나, 솔직하지만 상처 주지 않게 해 줘.",
  ],
  cheer: [
    "[부탁: 응원]",
    "1) 내 답에서 내가 스스로 알아채지 못한 나의 강점을 3가지 찾아, 왜 그렇게 봤는지도 알려 줘.",
    "2) 2027년 연말의 내가 지금의 나에게 보내는 짧은 응원 편지를 써 줘.",
    "3) 힘든 날 꺼내 볼 수 있는 응원 한 문장으로 마무리해 줘.",
  ],
};

const TONE = "말투는 다정하지만 과장하지 않게, 반말로 써 줘.";

const PART_HEAD: Record<Part, string> = { year: "[올해]", next: "[내년]", me: "[나라는 사람]" };

export function buildPrompt(r: ResultView, theme: PromptTheme = "comfort"): string {
  const answers = resolveAnswers(r);
  const section = (part: Part) => [
    PART_HEAD[part],
    ...QUESTIONS.filter((q) => q.part === part).flatMap((q) => {
      const a = answers.get(q.key);
      if (!a) return [];
      const note = a.note.trim();
      if (a.choices.length === 0) return [`- ${q.promptLabel}: "${note}"`]; // 고르지 않고 직접 쓴 답
      return [`- ${q.promptLabel}: ${a.choices.map((c) => c.label).join(", ")}${note ? ` ("${note}")` : ""}`];
    }),
  ];
  return [
    INTRO,
    "",
    ...section("year"),
    "",
    ...section("next"),
    "",
    ...section("me"),
    "",
    ...COMMON,
    "",
    ...ASKS[theme],
    "",
    TONE,
  ].join("\n");
}

/** 세 가지 테마의 프롬프트를 한 번에 */
export function buildPrompts(r: ResultView): Record<PromptTheme, string> {
  return { comfort: buildPrompt(r, "comfort"), advice: buildPrompt(r, "advice"), cheer: buildPrompt(r, "cheer") };
}
