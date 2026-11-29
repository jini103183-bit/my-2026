import { describe, expect, test } from "vitest";
import { CHAPTERS, QUESTIONS } from "@/content/questions";

describe("질문 25개 콘텐츠 (질문_초안.md)", () => {
  test("25개: 1~10번 올해, 11~20번 내년, 21~25번 나라는 사람", () => {
    expect(QUESTIONS).toHaveLength(25);
    QUESTIONS.forEach((q, i) => expect(q.part).toBe(i < 10 ? "year" : i < 20 ? "next" : "me"));
  });

  test("홀수 번호는 단어 질문, 짝수 번호는 보기 질문", () => {
    QUESTIONS.forEach((q, i) => expect(q.kind).toBe(i % 2 === 0 ? "word" : "option"));
  });

  test("단어 질문은 선택지 24개, 보기 질문은 12~14개 (v4에서 2배)", () => {
    for (const q of QUESTIONS) {
      if (q.kind === "word") expect(q.choices).toHaveLength(24);
      else {
        expect(q.choices.length).toBeGreaterThanOrEqual(12);
        expect(q.choices.length).toBeLessThanOrEqual(14);
      }
    }
  });

  test("질문 번호는 y01~y10, n11~n20, m21~m25로 시작하고 모두 다르다", () => {
    const keys = QUESTIONS.map((q) => q.key);
    expect(new Set(keys).size).toBe(25);
    QUESTIONS.forEach((q, i) => {
      const n = String(i + 1).padStart(2, "0");
      expect(q.key.startsWith(`${i < 10 ? "y" : i < 20 ? "n" : "m"}${n}_`)).toBe(true);
    });
  });

  test("한 질문 안에서 선택지 번호와 문구가 겹치지 않는다", () => {
    for (const q of QUESTIONS) {
      expect(new Set(q.choices.map((c) => c.key)).size).toBe(q.choices.length);
      expect(new Set(q.choices.map((c) => c.label)).size).toBe(q.choices.length);
    }
  });

  test("보기 질문의 선택지는 모두 코멘트가 있다", () => {
    for (const q of QUESTIONS.filter((q) => q.kind === "option")) {
      for (const c of q.choices) expect(c.comment, `${q.key}/${c.label}`).toBeTruthy();
    }
  });

  test("단어 질문은 모두 {단어} 자리가 있는 문장 틀이 있다", () => {
    for (const q of QUESTIONS.filter((q) => q.kind === "word")) expect(q.commentTemplate).toContain("{단어}");
  });

  test("모든 질문에 대화 질문과 프롬프트 이름이 있다", () => {
    for (const q of QUESTIONS) {
      expect(q.talk).toBeTruthy();
      expect(q.promptLabel).toBeTruthy();
    }
  });

  test("T-81 질문 제목에는 '올해'·'내년'이 없다", () => {
    for (const q of QUESTIONS) expect(q.title).not.toMatch(/올해|내년/);
  });

  test("첫 질문은 '2026년을 한 단어로 표현한다면?', 마지막은 '함께할 사람에게 하고 싶은 말은?'", () => {
    expect(QUESTIONS[0].title.replace(/ /g, " ")).toBe("2026년을 한 단어로 표현한다면?");
    expect(QUESTIONS[19].title).toBe("함께할 사람에게 하고 싶은 말은?");
    expect(QUESTIONS[24].title).toBe("나를 지키는 단어 하나는?");
  });

  test("장 넘김 카드 2장", () => {
    expect(CHAPTERS.year).toEqual({ label: "첫 번째 장", title: "올해의 나", desc: "지나온 한 해를 천천히 돌아봐요" });
    expect(CHAPTERS.next).toEqual({ label: "두 번째 장", title: "내년의 나", desc: "다가올 한 해를 그려 봐요" });
  });
});
