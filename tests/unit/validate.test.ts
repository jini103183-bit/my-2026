import { describe, expect, test } from "vitest";
import { validateResultInput } from "@/lib/validate";
import { validInput } from "../helpers/answers";

const withAnswer = (i: number, patch: Record<string, unknown>) => {
  const v = validInput();
  return { ...v, answers: v.answers.map((a, j) => (j === i ? { ...a, ...patch } : a)) };
};

describe("validateResultInput (A-01 보내는 데이터)", () => {
  test("정상 입력", () => {
    const r = validateResultInput(validInput());
    expect(r.ok).toBe(true);
  });

  test("닉네임은 앞뒤 공백을 지운다", () => {
    const r = validateResultInput({ ...validInput(), nickname: "  별 " });
    expect(r.ok && r.data.nickname).toBe("별");
  });

  test("T-47 닉네임 빈칸·공백만·11자 → INVALID_NICKNAME", () => {
    for (const nickname of ["", "   ", "가".repeat(11)]) {
      expect(validateResultInput({ ...validInput(), nickname })).toEqual({ ok: false, error: "INVALID_NICKNAME" });
    }
  });

  test("T-47 19개 질문만 → INVALID_ANSWERS", () => {
    const v = validInput();
    expect(validateResultInput({ ...v, answers: v.answers.slice(1) })).toEqual({ ok: false, error: "INVALID_ANSWERS" });
  });

  test("T-47 한 질문에 4개 → INVALID_ANSWERS", () => {
    expect(validateResultInput(withAnswer(0, { choiceKeys: ["c01", "c02", "c03", "c04"] })).ok).toBe(false);
  });

  test("건너뛴 질문(0개, 한마디 없음)도 받는다", () => {
    expect(validateResultInput(withAnswer(0, { choiceKeys: [], note: "" })).ok).toBe(true);
    expect(validateResultInput(withAnswer(0, { choiceKeys: [], note: "  " + String.fromCharCode(10) + " " })).ok).toBe(true);
  });

  test("고르지 않고 한마디만 쓴 답은 받는다", () => {
    const r = validateResultInput(withAnswer(0, { choiceKeys: [], note: "말로 다 못 해" }));
    expect(r.ok && r.data.answers[0]).toEqual(expect.objectContaining({ choiceKeys: [], note: "말로 다 못 해" }));
  });

  test("T-48 그 질문에 없는 번호, 같은 번호 두 번, 없는 질문 번호 → INVALID_ANSWERS", () => {
    expect(validateResultInput(withAnswer(1, { choiceKeys: ["c99"] }))).toEqual({ ok: false, error: "INVALID_ANSWERS" }); // 2번 보기는 7개뿐
    expect(validateResultInput(withAnswer(0, { choiceKeys: ["c01", "c01"] })).ok).toBe(false);
    expect(validateResultInput(withAnswer(0, { questionKey: "zz99_none" })).ok).toBe(false);
  });

  test("같은 질문이 두 번 → INVALID_ANSWERS", () => {
    const v = validInput();
    expect(validateResultInput({ ...v, answers: [...v.answers.slice(0, 19), v.answers[0]] }).ok).toBe(false);
  });

  test("T-47 한마디 41자 → NOTE_TOO_LONG", () => {
    expect(validateResultInput(withAnswer(0, { note: "가".repeat(41) }))).toEqual({ ok: false, error: "NOTE_TOO_LONG" });
  });

  test("한마디의 줄바꿈은 공백 하나로 바꾸고 앞뒤 공백을 지운다", () => {
    const r = validateResultInput(withAnswer(0, { note: " 첫눈\n\n온 날 " }));
    expect(r.ok && r.data.answers[0].note).toBe("첫눈 온 날");
  });

  test("한마디가 없으면 빈 문자열", () => {
    const v = validInput();
    const answers = v.answers.map(({ questionKey, choiceKeys }) => ({ questionKey, choiceKeys }));
    const r = validateResultInput({ ...v, answers });
    expect(r.ok && r.data.answers[0].note).toBe("");
  });

  test("초대한 결과 번호는 선택, 모양이 맞아야 한다", () => {
    expect(validateResultInput({ ...validInput(), invitedByShareCode: "k3x9q7m2vt8p" }).ok).toBe(true);
    expect(validateResultInput({ ...validInput(), invitedByShareCode: "<script>" }).ok).toBe(false);
  });

  test("모양이 아예 다르면 INVALID_ANSWERS", () => {
    expect(validateResultInput(null).ok).toBe(false);
    expect(validateResultInput("hello").ok).toBe(false);
  });
});
