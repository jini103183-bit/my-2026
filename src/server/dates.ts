// 자동 삭제 날짜 계산 (docs/권한정책.md "결과 지우기"): 만든 때 + 30일 (사용자 결정 2026-11-28)
export const RETENTION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

/** 만든 때로부터 정확히 30일 뒤(같은 시각) */
export function expiresAtFrom(createdAt: Date): Date {
  return new Date(createdAt.getTime() + RETENTION_DAYS * DAY_MS);
}
