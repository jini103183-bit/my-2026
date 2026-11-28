// 받침에 맞는 조사 고르기 (편지 문장 틀에 단어를 끼울 때, docs/plan.md Task 8)

export type JosaPair = "이/가" | "을/를" | "은/는" | "와/과" | "(으)로";

/** 마지막 글자의 받침 번호. 한글이 아니면 0(받침 없음)으로 본다. ㄹ받침은 8. */
function jongseong(word: string): number {
  const last = word.trim().slice(-1);
  const code = last.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return 0;
  return code % 28;
}

export function josa(word: string, pair: JosaPair): string {
  const jong = jongseong(word);
  const has = jong !== 0;
  switch (pair) {
    case "이/가":
      return word + (has ? "이" : "가");
    case "을/를":
      return word + (has ? "을" : "를");
    case "은/는":
      return word + (has ? "은" : "는");
    case "와/과":
      return word + (has ? "과" : "와");
    case "(으)로":
      return word + (has && jong !== 8 ? "으로" : "로");
  }
}

/** ["첫눈","짙은 안개"] → "첫눈과 짙은 안개", 셋이면 "바다, 산과 미술관" */
export function joinWords(words: string[]): string {
  if (words.length <= 1) return words[0] ?? "";
  const head = words.slice(0, -1);
  const last = words[words.length - 1];
  return `${josa(head.join(", "), "와/과")} ${last}`;
}

const MARKERS: Array<[string, JosaPair]> = [
  ["(으)로", "(으)로"],
  ["이(가)", "이/가"],
  ["을(를)", "을/를"],
  ["은(는)", "은/는"],
  ["와(과)", "와/과"],
];

/** 문장 틀의 {단어}(+조사 표시)를 고른 단어로 채운다 */
export function fillTemplate(template: string, words: string[]): string {
  const joined = joinWords(words);
  for (const [marker, pair] of MARKERS) {
    const slot = `{단어}${marker}`;
    if (template.includes(slot)) return template.replace(slot, josa(joined, pair));
  }
  return template.replace("{단어}", joined);
}
