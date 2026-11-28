import { describe, expect, test } from "vitest";
import { hashToken, newOwnerToken, newShareCode } from "@/server/tokens";

describe("결과 링크 번호 (shareCode)", () => {
  test("영어 소문자+숫자 12자", () => {
    expect(newShareCode()).toMatch(/^[a-z0-9]{12}$/);
  });

  test("1000번 만들어도 겹치지 않는다", () => {
    const set = new Set(Array.from({ length: 1000 }, () => newShareCode()));
    expect(set.size).toBe(1000);
  });

  test("가짜 데이터 주소(fake-)와 섞이지 않는다", () => {
    expect(newShareCode().startsWith("fake")).toBe(false);
  });
});

describe("주인 확인 비밀값 (ownerToken)", () => {
  test("32바이트 base64url (43자)", () => {
    expect(newOwnerToken()).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  test("매번 다르다", () => {
    expect(newOwnerToken()).not.toBe(newOwnerToken());
  });

  test("hashToken은 SHA-256 hex, 같은 입력에 같은 값, 원문과 다르다", () => {
    const t = newOwnerToken();
    expect(hashToken(t)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(t)).toBe(hashToken(t));
    expect(hashToken(t)).not.toBe(t);
    expect(hashToken("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  });
});
