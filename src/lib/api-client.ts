import type { ResultInput } from "@/lib/validate";

// 화면에서 API를 부르는 함수 (docs/api_명세서.md). 실패해도 예외를 던지지 않고 안내 문구를 돌려준다.
const NETWORK_MESSAGE = "저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string; message: string };

async function call<T>(input: string, init: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(input, init);
    const body = await res.json().catch(() => null);
    if (res.ok) return { ok: true, data: body as T };
    return {
      ok: false,
      error: (body as { error?: string } | null)?.error ?? "SERVER_ERROR",
      message: (body as { message?: string } | null)?.message ?? NETWORK_MESSAGE,
    };
  } catch {
    return { ok: false, error: "NETWORK", message: NETWORK_MESSAGE };
  }
}

/** A-01 결과 저장 */
export function createResult(input: ResultInput) {
  return call<{ shareCode: string; ownerToken: string; pairedWith: string[] }>("/api/results", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
}

/** A-02 결과 불러오기 */
export function getResult(shareCode: string) {
  return call<import("@/lib/result-view").ResultView>(`/api/results/${encodeURIComponent(shareCode)}`, { method: "GET" });
}

/** A-04 비교 짝 만들기 (주인 확인 비밀값을 머리말로) */
export function createPair(mine: { shareCode: string; ownerToken: string }, otherShareCode: string) {
  return call<{ paired: boolean; alreadyPaired: boolean }>("/api/pairs", {
    method: "POST",
    headers: { "content-type": "application/json", "x-owner-token": mine.ownerToken },
    body: JSON.stringify({ myShareCode: mine.shareCode, otherShareCode }),
  });
}

/** A-03 내 비교 목록 (주인 확인 비밀값을 머리말로) */
export function getComparisons(mine: { shareCode: string; ownerToken: string }) {
  return call<{ partners: Array<import("@/lib/result-view").ResultView & { pairedAt: string }> }>(
    `/api/results/${encodeURIComponent(mine.shareCode)}/comparisons`,
    { method: "GET", headers: { "x-owner-token": mine.ownerToken } },
  );
}

/** A-05 내 결과 지우기 (주인 확인 비밀값을 머리말로) */
export function deleteResult(mine: { shareCode: string; ownerToken: string }) {
  return call<{ deleted: true }>(`/api/results/${encodeURIComponent(mine.shareCode)}`, {
    method: "DELETE",
    headers: { "x-owner-token": mine.ownerToken },
  });
}
