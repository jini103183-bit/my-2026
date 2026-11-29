import { describe, expect, test } from "vitest";
import { FAKE_HANEUL } from "@/lib/fake-results";
import { buildPrompt } from "@/lib/prompt";

describe("buildPrompt (F-15)", () => {
  const p = buildPrompt(FAKE_HANEUL);
  const lines = p.split("\n");

  test("첫 줄은 소개, 그다음 [올해] 10줄, [내년] 10줄, [나라는 사람] 5줄", () => {
    expect(lines[0]).toBe("나는 연말을 맞아 올해, 내년, 그리고 나라는 사람에 대한 질문 25개에 답했어. 내 답은 아래와 같아.");
    const y = lines.indexOf("[올해]");
    const n = lines.indexOf("[내년]");
    expect(y).toBeGreaterThan(0);
    expect(lines.slice(y + 1, y + 11).every((l) => l.startsWith("- "))).toBe(true);
    expect(lines[y + 11]).toBe("");
    expect(lines.slice(n + 1, n + 11).every((l) => l.startsWith("- "))).toBe(true);
    const m = lines.indexOf("[나라는 사람]");
    expect(lines.slice(m + 1, m + 6).every((l) => l.startsWith("- "))).toBe(true);
    expect(lines).toContain("- 방전됐을 때 나의 충전법: 혼자 푹 잔다");
  });

  test("줄마다 '- 프롬프트 이름: 고른 답들', 여러 개는 쉼표로", () => {
    expect(lines).toContain("- 올해를 한 단어로 말하면: 성장, 롤러코스터");
    expect(lines).toContain("- 내년을 계절로 말하면: 이른 봄");
  });

  test("한마디는 괄호와 따옴표로", () => {
    expect(lines).toContain('- 내년에 꼭 해 보고 싶은 것: 긴 여행 ("제주 한 달 살기!")');
  });

  test("끝에는 부탁 세 가지와 말투", () => {
    expect(p.trimEnd().endsWith("말투는 다정하지만 과장하지 않게, 반말로 써 줘.")).toBe(true);
    expect(p).toContain("1) 올해의 나를 세 문장으로 정리해 주고,");
    expect(p).toContain("2) 내 성향에서 내가 미처 알아채지 못했을 것 같은 점을 하나 짚어 주고,");
    expect(p).toContain("3) 내년의 나에게 보내는 짧고 따뜻한 편지를 써 줘.");
  });

  test("닉네임, 결과 번호, 링크는 넣지 않는다", () => {
    expect(p).not.toContain("하늘");
    expect(p).not.toContain(FAKE_HANEUL.shareCode);
    expect(p).not.toMatch(/https?:\/\//);
  });

  test("모르는 번호뿐인 질문은 줄이 빠진다", () => {
    const r = {
      ...FAKE_HANEUL,
      answers: FAKE_HANEUL.answers.map((a) => (a.questionKey === "y02_words" ? { ...a, choiceKeys: ["c99"] } : a)),
    };
    expect(buildPrompt(r)).not.toContain("올해 가장 많이 한 말");
  });
});
