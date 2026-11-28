import type { Mine } from "@/lib/storage";

// 결과 화면 종류 (docs/기능명세서.md F-08, 화면흐름도 ③-가/③-나/③-다)
export type ResultViewKind = "mine" | "other-with-mine" | "other-only";

export function decideView(shareCode: string, mine: Mine | null): ResultViewKind {
  if (!mine) return "other-only";
  return mine.shareCode === shareCode ? "mine" : "other-with-mine";
}
