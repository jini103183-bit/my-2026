import { describe, expect, test } from "vitest";
import { FAKE_HANEUL } from "@/lib/fake-results";
import { buildPrompt, buildPrompts, PROMPT_THEMES } from "@/lib/prompt";

describe("buildPrompt (F-15)", () => {
  const p = buildPrompt(FAKE_HANEUL, "comfort");
  const lines = p.split("\n");

  test("첫 줄은 소개, 그다음 [올해의 기록] 10줄, [나를 이해하는 시간] 5줄, [내년의 약속] 10줄", () => {
    expect(lines[0]).toBe("나는 연말을 맞아 올해를 돌아보고, 나를 이해하고, 내년을 약속하는 질문 25개에 답했어. 내 답은 아래와 같아.");
    const y = lines.indexOf("[올해의 기록]");
    const m = lines.indexOf("[나를 이해하는 시간]");
    const n = lines.indexOf("[내년의 약속]");
    expect(y).toBeLessThan(m);
    expect(m).toBeLessThan(n);
    expect(lines.slice(y + 1, y + 11).every((l) => l.startsWith("- "))).toBe(true);
    expect(lines[y + 11]).toBe("");
    expect(lines.slice(m + 1, m + 6).every((l) => l.startsWith("- "))).toBe(true);
    expect(lines.slice(n + 1, n + 11).every((l) => l.startsWith("- "))).toBe(true);
    expect(lines).toContain("- 방전됐을 때 나의 충전법: 혼자 푹 잔다");
  });

  test("줄마다 '- 프롬프트 이름: 고른 답들', 여러 개는 쉼표로", () => {
    expect(lines).toContain("- 2026년을 한 단어로 표현하면: 성장, 롤러코스터");
    expect(lines).toContain("- 2027년에 기다려지는 순간: 기다리던 여행의 출발일");
    expect(lines).toContain('- 2027년 1월 1일 0시에 듣고 싶은 노래: "다 괜찮아질 거야"'); // 직접 쓰기
  });

  test("한마디는 괄호와 따옴표로", () => {
    expect(lines).toContain('- 내년에 꼭 경험하거나 도전해 보고 싶은 것: 긴 여행 ("제주 한 달 살기!")');
  });

  test("요약하지 말고 새로운 관점에서 — 세 테마 모두 같은 당부와 말투", () => {
    for (const t of PROMPT_THEMES) {
      const q = buildPrompt(FAKE_HANEUL, t.key);
      expect(q).toContain("요약하지는 마");
      expect(q).toContain("새로운 관점");
      expect(q.trimEnd().endsWith("말투는 다정하지만 과장하지 않게, 반말로 써 줘.")).toBe(true);
    }
  });

  test("테마마다 부탁이 다르다: 위로 · 충고 · 응원", () => {
    const all = buildPrompts(FAKE_HANEUL);
    expect(PROMPT_THEMES.map((t) => t.label)).toEqual(["위로받기", "충고 듣기", "응원받기"]);
    expect(all.comfort).toContain("[부탁: 위로]");
    expect(all.comfort).toContain("따뜻하게 위로해 줘");
    expect(all.advice).toContain("[부탁: 충고]");
    expect(all.advice).toContain("작고 구체적인 행동 3가지");
    expect(all.cheer).toContain("[부탁: 응원]");
    expect(all.cheer).toContain("강점을 3가지");
    expect(new Set(Object.values(all)).size).toBe(3);
  });

  test("닉네임, 결과 번호, 링크는 넣지 않는다", () => {
    for (const q of Object.values(buildPrompts(FAKE_HANEUL))) {
      expect(q).not.toContain("하늘");
      expect(q).not.toContain(FAKE_HANEUL.shareCode);
      expect(q).not.toMatch(/https?:\/\//);
    }
  });

  test("모르는 번호뿐인 질문은 줄이 빠진다", () => {
    const r = {
      ...FAKE_HANEUL,
      answers: FAKE_HANEUL.answers.map((a) => (a.questionKey === "y02_self" ? { ...a, choiceKeys: ["c99"] } : a)),
    };
    expect(buildPrompt(r)).not.toContain("올해 스스로에게 가장 자주 했던 말");
  });

  test("고르지 않고 한마디만 쓴 답은 따옴표로 그대로", () => {
    const r = { ...FAKE_HANEUL, answers: FAKE_HANEUL.answers.map((a) => (a.questionKey === "y02_self" ? { ...a, choiceKeys: [], note: "말로 다 못 해" } : a)) };
    expect(buildPrompt(r).split(String.fromCharCode(10))).toContain('- 올해 스스로에게 가장 자주 했던 말: "말로 다 못 해"');
  });
});
