import { fillTemplate } from "@/lib/josa";
import { resolveAnswers, type ResultView } from "@/lib/result-view";

// 코멘트 편지 (docs/기능명세서.md F-09)
export type Sentence = { questionKey: string; text: string; marks: string[]; note?: string };
export type Letter = { to: string; paragraphs: Sentence[][]; from: "나의 2026" };

/** 문단: ① 올해 돌아보기 ② 올해의 나 ③ 내년 (단어 3 + 보기 2) ④ 나라는 사람 */
export const LETTER_PARAGRAPHS: string[][] = [
  ["y01_word", "y02_words", "y03_support", "y04_myself", "y05_scene"],
  ["y06_tired", "y07_newme", "y08_quit", "y09_temp", "y10_sentence"],
  ["n11_bag", "n12_try", "n13_place", "n18_say", "n19_season"],
  ["m21_energy", "m22_charge", "m23_drain", "m24_friends", "m25_value"],
];

export function buildLetter(r: ResultView): Letter {
  const answers = resolveAnswers(r);
  const paragraphs = LETTER_PARAGRAPHS.map((keys) =>
    keys.flatMap((key): Sentence[] => {
      const a = answers.get(key);
      if (!a || a.choices.length === 0) return []; // 한마디만 쓴 질문은 편지 문장 없이 건너뛴다
      const marks = a.choices.map((c) => c.label);
      const text =
        a.question.kind === "word"
          ? fillTemplate(a.question.commentTemplate ?? "{단어}", marks)
          : (a.choices[0].comment ?? "");
      if (!text) return [];
      return [{ questionKey: key, text, marks, ...(a.note ? { note: a.note } : {}) }];
    }),
  );
  return { to: r.nickname, paragraphs, from: "나의 2026" };
}
