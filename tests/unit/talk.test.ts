import { describe, expect, test } from "vitest";
import { questionByKey } from "@/content/questions";
import { FAKE_HANEUL } from "@/lib/fake-results";
import type { ResultView } from "@/lib/result-view";
import { pickTalkQuestions } from "@/lib/talk";

const talkOf = (k: string) => questionByKey(k)!.talk;
const noNotes = (r: ResultView): ResultView => ({ ...r, answers: r.answers.map((a) => ({ ...a, note: "" })) });

describe("pickTalkQuestions (F-10)", () => {
  test("T-15 한마디를 적은 질문 2개가 앞에, 나머지 하나는 질문 순서대로", () => {
    // 하늘은 y05_scene, n17_try, n25_song(직접 쓰기)에 한마디를 적었다 — 질문 순서대로 앞 3개
    expect(pickTalkQuestions(FAKE_HANEUL)).toEqual([talkOf("y05_scene"), talkOf("n17_try"), talkOf("n25_song")]);
  });

  test("한마디가 없으면 질문 순서대로 3개", () => {
    expect(pickTalkQuestions(noNotes(FAKE_HANEUL))).toEqual([
      talkOf("y01_word"),
      talkOf("y02_self"),
      talkOf("y03_support"),
    ]);
  });

  test("고른 답이 없거나 모르는 번호뿐인 질문은 건너뛴다", () => {
    const r = noNotes(FAKE_HANEUL);
    r.answers = r.answers.map((a) => (a.questionKey === "y01_word" ? { ...a, choiceKeys: ["c99"] } : a));
    expect(pickTalkQuestions(r)[0]).toBe(talkOf("y02_self"));
  });
});
