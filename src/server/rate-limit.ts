import { apiError } from "@/server/errors";

// 너무 많은 요청 막기 (docs/plan.md Task 19, api_명세서 429)
// 한계: 서버 한 대의 메모리에서만 센다. Vercel에서 서버가 여러 대로 나뉘면 정확하지 않다(MVP에서는 받아들임).
export const LIMITS = { read: 60, save: 10, other: 30 } as const;
export type Bucket = keyof typeof LIMITS;
const WINDOW_MS = 60_000;

const g = globalThis as unknown as { __my2026Rate?: Map<string, { start: number; count: number }> };
const windows = (g.__my2026Rate ??= new Map());

/** 테스트 전용 */
export function resetRateLimitsForTest(): void {
  windows.clear();
}

/** 1분 창 안에서 limit번까지 true */
export function checkRate(key: string, limit: number, windowMs = WINDOW_MS, now = Date.now()): boolean {
  const w = windows.get(key);
  if (!w || now - w.start >= windowMs) {
    windows.set(key, { start: now, count: 1 });
    return true;
  }
  if (w.count >= limit) return false;
  w.count++;
  return true;
}

/** 요청한 곳: x-forwarded-for의 첫 값 (Vercel이 넣어 준다) */
export function clientKey(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

function scale(): number {
  const n = Number(process.env.RATE_LIMIT_SCALE);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

/** API 처리 함수 앞에 요청 제한을 붙인다 */
export function withRateLimit<A extends unknown[]>(
  bucket: Bucket,
  handler: (req: Request, ...rest: A) => Promise<Response>,
) {
  return async (req: Request, ...rest: A): Promise<Response> => {
    if (!checkRate(`${clientKey(req)}:${bucket}`, LIMITS[bucket] * scale())) return apiError(429, "TOO_MANY_REQUESTS");
    return handler(req, ...rest);
  };
}
