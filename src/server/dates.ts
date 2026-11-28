// 자동 삭제 날짜 계산 (docs/권한정책.md "결과 지우기"): 만든 때 + 6개월, 한국 시간 달력 기준
const KST_OFFSET_MS = 9 * 60 * 60 * 1000; // 한국은 서머타임이 없다

/** 6개월 뒤 같은 날 같은 시각(한국 시간). 그 달에 같은 날이 없으면 그 달 마지막 날. */
export function addSixMonths(d: Date): Date {
  const k = new Date(d.getTime() + KST_OFFSET_MS); // UTC 값으로 한국 시간 달력을 읽는다
  const y = k.getUTCFullYear();
  const m = k.getUTCMonth() + 6;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const day = Math.min(k.getUTCDate(), lastDay);
  const shifted = Date.UTC(y, m, day, k.getUTCHours(), k.getUTCMinutes(), k.getUTCSeconds(), k.getUTCMilliseconds());
  return new Date(shifted - KST_OFFSET_MS);
}
