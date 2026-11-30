import { QUESTIONS } from "@/content/questions";
import { resolveAnswers, type ResultView } from "@/lib/result-view";

// 두 결과 비교 (docs/기능명세서.md F-13)
export const DIFF_MAX = 3;

export type Comparison = {
  /** 같은 질문에서 둘 다 고른 것 (a가 고른 순서) */
  same: Array<{ questionKey: string; choiceKeys: string[] }>;
  /** 둘 다 답했지만 하나도 겹치지 않은 질문, 질문 순서대로 최대 3개 */
  diffs: Array<{ questionKey: string; a: string[]; b: string[] }>;
};

export function compareResults(a: ResultView, b: ResultView): Comparison {
  const ra = resolveAnswers(a);
  const rb = resolveAnswers(b);
  const same: Comparison["same"] = [];
  const diffs: Comparison["diffs"] = [];

  for (const q of QUESTIONS) {
    const x = ra.get(q.key);
    const y = rb.get(q.key);
    if (!x || !y || x.choices.length === 0 || y.choices.length === 0) continue; // 한마디만 쓴 답은 비교하지 않는다
    const xs = x.choices.map((c) => c.key);
    const ys = y.choices.map((c) => c.key);
    const both = xs.filter((k) => ys.includes(k));
    if (both.length > 0) same.push({ questionKey: q.key, choiceKeys: both });
    else if (diffs.length < DIFF_MAX) diffs.push({ questionKey: q.key, a: xs, b: ys });
  }
  return { same, diffs };
}
