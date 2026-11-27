// 닉네임 규칙 (docs/기능명세서.md F-01): 앞뒤 공백 제거 후 1~10자
export const NICKNAME_MAX = 10;

export type NicknameError = "EMPTY" | "TOO_LONG";

/** 글자 단위로 자른다. 이모지처럼 두 칸을 쓰는 글자가 반쪽으로 깨지지 않게 코드 포인트로 센다. */
function chars(s: string): string[] {
  return Array.from(s);
}

/** 입력하는 동안 쓰는 제한: 공백은 그대로 두고 10자만 넘지 않게 자른다. */
export function limitNickname(raw: string): { value: string; cut: boolean } {
  const c = chars(raw);
  if (c.length <= NICKNAME_MAX) return { value: raw, cut: false };
  return { value: c.slice(0, NICKNAME_MAX).join(""), cut: true };
}

/** 시작할 때 쓰는 최종 값: 앞뒤 공백을 지우고 비었는지, 너무 긴지 알려준다. */
export function normalizeNickname(raw: string): { value: string; error: NicknameError | null } {
  const trimmed = raw.trim();
  if (trimmed === "") return { value: "", error: "EMPTY" };
  const { value, cut } = limitNickname(trimmed);
  return { value, error: cut ? "TOO_LONG" : null };
}
