import { describe, expect, test, vi } from "vitest";
import { shareMessage, shareResult, type ShareNavigator } from "@/lib/share";

const URL_ = "https://my-2026.example/r/k3x9q7m2vt8p";

describe("shareMessage (F-11 공유 문구)", () => {
  test("닉네임이 들어간 편지 말투 문구", () => {
    expect(shareMessage("하늘")).toBe("하늘의 BYE 2026 영수증이 도착했어요. 나도 남겨 보고 같이 이야기해요.");
  });
});

describe("shareResult (F-11)", () => {
  test("폰의 공유 기능이 있으면 공유한다", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const nav: ShareNavigator = { share, clipboard: { writeText: vi.fn() } };
    expect(await shareResult(URL_, "하늘", nav)).toBe("shared");
    expect(share).toHaveBeenCalledWith({
      title: "하늘의 2026",
      text: "하늘의 BYE 2026 영수증이 도착했어요. 나도 남겨 보고 같이 이야기해요.",
      url: URL_,
    });
  });

  test("공유 창에서 사용자가 취소하면 cancelled (복사하지 않음)", async () => {
    const writeText = vi.fn();
    const nav: ShareNavigator = {
      share: vi.fn().mockRejectedValue(new DOMException("cancel", "AbortError")),
      clipboard: { writeText },
    };
    expect(await shareResult(URL_, "하늘", nav)).toBe("cancelled");
    expect(writeText).not.toHaveBeenCalled();
  });

  test("T-43 공유 기능이 없으면 링크를 복사한다", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    expect(await shareResult(URL_, "하늘", { clipboard: { writeText } })).toBe("copied");
    expect(writeText).toHaveBeenCalledWith(URL_);
  });

  test("공유가 취소 말고 다른 이유로 실패하면 복사로 넘어간다", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const nav: ShareNavigator = { share: vi.fn().mockRejectedValue(new Error("not allowed")), clipboard: { writeText } };
    expect(await shareResult(URL_, "하늘", nav)).toBe("copied");
  });

  test("T-44 복사도 거절되면 manual", async () => {
    const nav: ShareNavigator = { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } };
    expect(await shareResult(URL_, "하늘", nav)).toBe("manual");
  });

  test("복사 기능 자체가 없어도 manual", async () => {
    expect(await shareResult(URL_, "하늘", {})).toBe("manual");
  });
});
