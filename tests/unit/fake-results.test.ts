import { afterEach, describe, expect, test, vi } from "vitest";
import { fakeResult } from "@/lib/fake-results";

afterEach(() => vi.unstubAllEnvs());

describe("fakeResult (화면 확인용 가짜 편지)", () => {
  test("개발·테스트에서는 열린다", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(fakeResult("fake-haneul")?.nickname).toBe("하늘");
  });

  test("배포(production)에서는 꺼져 있다", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ENABLE_FAKE_RESULTS", "");
    expect(fakeResult("fake-haneul")).toBeNull();
  });

  test("배포에서도 ENABLE_FAKE_RESULTS=1이면 켤 수 있다", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ENABLE_FAKE_RESULTS", "1");
    expect(fakeResult("fake-haneul")).not.toBeNull();
  });
});
