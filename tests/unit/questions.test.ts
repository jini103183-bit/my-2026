import { describe, expect, test } from "vitest";
import { CHAPTERS, PART_ORDER, QUESTIONS } from "@/content/questions";

const plain = (t: string) => t.replace(/ /g, " ");

describe("질문 25개 콘텐츠 (질문_초안.md v7)", () => {
  test("25개: 1~10 올해의 기록, 11~15 나를 이해하는 시간, 16~25 내년의 약속", () => {
    expect(QUESTIONS).toHaveLength(25);
    expect(PART_ORDER).toEqual(["year", "me", "next"]);
    QUESTIONS.forEach((q, i) => expect(q.part).toBe(i < 10 ? "year" : i < 15 ? "me" : "next"));
  });

  test("질문 번호는 y01~y10, m11~m15, n16~n25로 시작하고 모두 다르다", () => {
    const keys = QUESTIONS.map((q) => q.key);
    expect(new Set(keys).size).toBe(25);
    QUESTIONS.forEach((q, i) => {
      const n = String(i + 1).padStart(2, "0");
      expect(q.key.startsWith(`${i < 10 ? "y" : i < 15 ? "m" : "n"}${n}_`)).toBe(true);
    });
  });

  test("종류: 단어 8개 · 보기 17개, 25번은 추천곡 6곡 + 목록에 없으면 한마디 칸에 직접", () => {
    const count = (k: string) => QUESTIONS.filter((q) => q.kind === k).length;
    expect([count("word"), count("option"), count("text")]).toEqual([8, 17, 0]);
    expect(QUESTIONS[24].choices.map((c) => c.label)).toEqual([
      "원필 - 행운을 빌어 줘", "백예린 - Rest", "페퍼톤스 - 행운을 빌어요",
      "최유리 - 방황하는 젊음", "소수빈 - 잘 되길 바랄게", "제이레빗 - 좋은 일이 있을 거야",
    ]);
    expect(QUESTIONS[24].notePlaceholder).toBe("목록에 없는 노래를 적어도 좋아요");
    for (const q of QUESTIONS.slice(0, 24)) expect(q.choices.length).toBeGreaterThanOrEqual(10);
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

  test("T-81 질문 제목에는 '올해'·'내년'이 없다 (시점은 위 작은 라벨로)", () => {
    for (const q of QUESTIONS) expect(q.title).not.toMatch(/올해|내년/);
  });

  test("사용자가 정한 질문 문장", () => {
    expect(plain(QUESTIONS[0].title)).toBe("2026년을 한 단어로 표현한다면?");
    expect(QUESTIONS[1].title).toBe("스스로에게 가장 자주 했던 말은?");
    expect(QUESTIONS[10].title).toBe("나는 어떤 순간에 에너지를 얻을까?");
    expect(QUESTIONS[15].title).toBe("2027년을 위해 챙겨 가고 싶은 것은?");
    expect(QUESTIONS[19].title).toBe("덜어내고 싶은 물건은?");
    expect(QUESTIONS[24].title).toBe("1월 1일 0시에 듣고 싶은 노래는?");
  });

  test("2번 답은 중복 없이 12개, 17번 마지막은 '새로운 취미 시작하기', 22번에 '혼자만의 여행 떠나기'", () => {
    expect(QUESTIONS[1].choices.map((c) => c.label)).toEqual([
      "괜찮아", "일단 해보자", "피곤해", "조금만 더 버티자", "나중에 생각하자", "어떡하지",
      "할 수 있어", "그럴 수 있지", "왜 이렇게 바쁘지", "오늘은 쉬자", "이 정도면 잘했어", "다시 해보자",
    ]);
    expect(QUESTIONS[16].choices.at(-1)!.label).toBe("새로운 취미 시작하기");
    expect(QUESTIONS[21].choices.map((c) => c.label)).toContain("혼자만의 여행 떠나기");
  });

  test("장 넘김 카드 3장: CHAPTER 01 올해의 기록 · 02 나를 이해하는 시간 · 03 내년의 약속", () => {
    expect(CHAPTERS.year).toEqual({ label: "CHAPTER 01", title: "올해의 기록", desc: "내가 보낸 한 해의 장면, 감정, 경험을 돌아봅니다." });
    expect(CHAPTERS.me.label).toBe("CHAPTER 02");
    expect(CHAPTERS.me.title).toBe("나를 이해하는 시간");
    expect(CHAPTERS.next.label).toBe("CHAPTER 03");
    expect(CHAPTERS.next.title).toBe("내년의 약속");
  });
});
