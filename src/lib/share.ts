// 링크 보내기 (docs/기능명세서.md F-11): 폰 공유 기능 → 안 되면 링크 복사 → 그것도 안 되면 직접 복사 안내

export type ShareOutcome = "shared" | "cancelled" | "copied" | "manual";

/** 브라우저 navigator 중 공유·복사에 쓰는 부분 (테스트에서 바꿔 끼울 수 있게) */
export type ShareNavigator = {
  share?: (data: { title?: string; text?: string; url?: string }) => Promise<void>;
  clipboard?: { writeText?: (text: string) => Promise<void> };
};

export function shareMessage(nickname: string): string {
  return `${nickname}의 BYE 2026 영수증이 도착했어요. 나도 남겨 보고 같이 이야기해요.`;
}

function isAbort(e: unknown): boolean {
  return e instanceof Error && e.name === "AbortError";
}

export async function shareResult(
  url: string,
  nickname: string,
  nav: ShareNavigator = typeof navigator === "undefined" ? {} : (navigator as ShareNavigator),
): Promise<ShareOutcome> {
  if (typeof nav.share === "function") {
    try {
      await nav.share({ title: `${nickname}의 2026`, text: shareMessage(nickname), url });
      return "shared";
    } catch (e) {
      if (isAbort(e)) return "cancelled";
      // 공유가 막히면 복사로 넘어간다
    }
  }
  try {
    if (typeof nav.clipboard?.writeText !== "function") return "manual";
    await nav.clipboard.writeText(url);
    return "copied";
  } catch {
    return "manual";
  }
}
