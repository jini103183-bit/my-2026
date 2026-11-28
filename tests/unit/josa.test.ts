import { describe, expect, test } from "vitest";
import { fillTemplate, joinWords, josa } from "@/lib/josa";

describe("josa (받침에 맞는 조사)", () => {
  test("을/를", () => {
    expect(josa("첫눈", "을/를")).toBe("첫눈을");
    expect(josa("짙은 안개", "을/를")).toBe("짙은 안개를");
  });

  test("이/가", () => {
    expect(josa("새벽 산책", "이/가")).toBe("새벽 산책이");
    expect(josa("플레이리스트", "이/가")).toBe("플레이리스트가");
  });

  test("와/과, 은/는", () => {
    expect(josa("첫눈", "와/과")).toBe("첫눈과");
    expect(josa("바다", "와/과")).toBe("바다와");
    expect(josa("바다", "은/는")).toBe("바다는");
  });

  test("(으)로: 받침 있으면 으로, ㄹ받침이나 받침 없으면 로", () => {
    expect(josa("산책", "(으)로")).toBe("산책으로");
    expect(josa("바다", "(으)로")).toBe("바다로");
    expect(josa("길", "(으)로")).toBe("길로");
    expect(josa("짙은 안개", "(으)로")).toBe("짙은 안개로");
  });

  test("한글이 아닌 글자로 끝나면 받침 없는 쪽", () => {
    expect(josa("TV", "을/를")).toBe("TV를");
  });
});

describe("joinWords", () => {
  test("1개, 2개, 3개", () => {
    expect(joinWords(["첫눈"])).toBe("첫눈");
    expect(joinWords(["첫눈", "짙은 안개"])).toBe("첫눈과 짙은 안개");
    expect(joinWords(["바다", "산", "미술관"])).toBe("바다, 산과 미술관");
  });
});

describe("fillTemplate (단어 질문 문장 틀)", () => {
  test("{단어}(으)로", () => {
    expect(fillTemplate("올해를 {단어}(으)로 기억하는 너는", ["첫눈", "짙은 안개"])).toBe(
      "올해를 첫눈과 짙은 안개로 기억하는 너는",
    );
    expect(fillTemplate("올해를 {단어}(으)로 기억하는 너는", ["한파"])).toBe("올해를 한파로 기억하는 너는");
    expect(fillTemplate("올해를 {단어}(으)로 기억하는 너는", ["첫눈"])).toBe("올해를 첫눈으로 기억하는 너는");
  });

  test("{단어}이(가), {단어}을(를)", () => {
    expect(fillTemplate("흔들릴 때마다 {단어}이(가) 너를", ["새벽 산책"])).toBe("흔들릴 때마다 새벽 산책이 너를");
    expect(fillTemplate("흔들릴 때마다 {단어}이(가) 너를", ["낮잠", "플레이리스트"])).toBe(
      "흔들릴 때마다 낮잠과 플레이리스트가 너를",
    );
    expect(fillTemplate("가방에는 {단어}을(를) 챙기자", ["여권"])).toBe("가방에는 여권을 챙기자");
  });

  test("조사 없는 자리는 그대로 붙인다", () => {
    expect(fillTemplate("{단어}, 그 장면을", ["막차 창밖"])).toBe("막차 창밖, 그 장면을");
    expect(fillTemplate("너의 내년은 {단어} 같기를.", ["이른 봄"])).toBe("너의 내년은 이른 봄 같기를.");
  });
});
