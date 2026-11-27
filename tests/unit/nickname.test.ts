import { describe, expect, test } from "vitest";
import { NICKNAME_MAX, limitNickname, normalizeNickname } from "@/lib/nickname";

describe("normalizeNickname (F-01)", () => {
  test("앞뒤 공백을 지운다", () => {
    expect(normalizeNickname("  별 ")).toEqual({ value: "별", error: null });
  });

  test("공백만 있으면 EMPTY", () => {
    expect(normalizeNickname("   ")).toEqual({ value: "", error: "EMPTY" });
  });

  test("빈 문자열이면 EMPTY", () => {
    expect(normalizeNickname("")).toEqual({ value: "", error: "EMPTY" });
  });

  test("11자면 10자로 자르고 TOO_LONG", () => {
    expect(normalizeNickname("가나다라마바사아자차카")).toEqual({
      value: "가나다라마바사아자차",
      error: "TOO_LONG",
    });
  });

  test("정확히 10자는 그대로", () => {
    expect(normalizeNickname("가나다라마바사아자차")).toEqual({ value: "가나다라마바사아자차", error: null });
  });

  test("<, > 같은 글자는 바꾸지 않는다", () => {
    expect(normalizeNickname("<별>")).toEqual({ value: "<별>", error: null });
  });

  test("이모지는 한 글자로 센다", () => {
    expect(normalizeNickname("❄️별".repeat(1)).error).toBeNull();
    expect(normalizeNickname("😀".repeat(11))).toEqual({ value: "😀".repeat(10), error: "TOO_LONG" });
  });
});

describe("limitNickname (입력 중 글자 수 제한)", () => {
  test("최대 글자 수는 10", () => {
    expect(NICKNAME_MAX).toBe(10);
  });

  test("10자 넘으면 잘라내고 cut=true", () => {
    expect(limitNickname("가나다라마바사아자차카")).toEqual({ value: "가나다라마바사아자차", cut: true });
  });

  test("입력 중에는 공백을 지우지 않는다", () => {
    expect(limitNickname(" 하늘 ")).toEqual({ value: " 하늘 ", cut: false });
  });
});
