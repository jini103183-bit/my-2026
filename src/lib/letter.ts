import { fillTemplate } from "@/lib/josa";
import { resolveAnswers, type ResultView } from "@/lib/result-view";

// 나에게 보내는 말 (docs/기능명세서.md F-09) — 한 페이지 분량으로 (2026-12-01)
// 장마다 한 문단: 고른 답으로 만든 문장 3개 + 맺는 문장 1개. 마지막 문단은 25번 노래로 끝난다.
export type Sentence = { questionKey: string; text: string; marks: string[]; note?: string };
export type Letter = { to: string; paragraphs: Sentence[][]; from: "나의 2026" };

export const SONG_KEY = "n25_song";

export const LETTER_PARAGRAPHS: Array<{ keys: string[]; closing: string }> = [
  { keys: ["y01_word", "y03_support", "y05_scene"], closing: "그 모든 장면이 모여 지금의 네가 됐어." },
  { keys: ["y06_tired", "y07_newme", "y10_sentence"], closing: "지친 날도, 새로 알게 된 날도 다 너의 한 해야." },
  { keys: ["m11_energy", "m13_drain", "m14_value"], closing: "이제 너는 너를 조금 더 잘 아는 사람이 됐어." },
  { keys: ["n17_try", "n21_hope", "n22_allow"], closing: "" /* 25번 노래로 맺는다 */ },
];

/** 마지막 문단의 맺음: 고른 노래 → 직접 적은 노래 → 기본 문장 */
function songClosing(r: ResultView): Sentence {
  const a = resolveAnswers(r).get(SONG_KEY);
  const song = a?.choices[0]?.label ?? (a?.note.trim() || null);
  if (!song) return { questionKey: "closing-4", text: "2027년, 너의 첫 장이 따뜻하기를.", marks: [] };
  return { questionKey: "closing-4", text: `2027년 1월 1일 0시엔 이 노래로 시작하자. ♪ ${song}`, marks: [song] };
}

export function buildLetter(r: ResultView): Letter {
  const answers = resolveAnswers(r);
  const paragraphs = LETTER_PARAGRAPHS.map(({ keys, closing }, i) => {
    const body = keys.flatMap((key): Sentence[] => {
      const a = answers.get(key);
      if (!a || a.choices.length === 0) return []; // 한마디만 쓰거나 건너뛴 질문은 문장 없이
      const marks = a.choices.map((c) => c.label);
      const text =
        a.question.kind === "word"
          ? fillTemplate(a.question.commentTemplate ?? "{단어}", marks)
          : (a.choices[0].comment ?? "");
      if (!text) return [];
      return [{ questionKey: key, text, marks, ...(a.note ? { note: a.note } : {}) }];
    });
    const end = closing ? { questionKey: `closing-${i + 1}`, text: closing, marks: [] } : songClosing(r);
    return [...body, end];
  });
  return { to: r.nickname, paragraphs, from: "나의 2026" };
}
