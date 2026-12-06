// 관리 화면이 부르는 API (/api/admin/results). db-admin 스킬(scripts/admin-db.mjs)도 같은 주소를 부른다.

export type AdminRow = {
  shareCode: string;
  nickname: string;
  answerCount: number;
  createdAt: string;
  expiresAt: string;
};
export type AdminDetail = AdminRow & {
  answers: Array<{ questionKey: string; choiceKeys: string[]; note: string }>;
};

export class AdminApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

const TOKEN_KEY = "admin-token";
export const getAdminToken = () => (typeof window === "undefined" ? "" : (sessionStorage.getItem(TOKEN_KEY) ?? ""));
export const setAdminToken = (t: string) => sessionStorage.setItem(TOKEN_KEY, t);

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  const token = getAdminToken();
  if (token) headers["x-admin-token"] = token;
  let res: Response;
  try {
    res = await fetch(`/api/admin/results${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new AdminApiError(0, "인터넷 연결을 확인하고 다시 시도해 주세요.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AdminApiError(res.status, data.message ?? "문제가 생겼어요. 다시 시도해 주세요.", data.fields);
  return data as T;
}

export const adminApi = {
  list: (q = "") => call<{ items: AdminRow[] }>("GET", q ? `?q=${encodeURIComponent(q)}` : "").then((d) => d.items),
  get: (code: string) => call<{ item: AdminDetail }>("GET", `/${code}`).then((d) => d.item),
  create: (input: { nickname: string; expiresAt?: string }) =>
    call<{ item: AdminDetail }>("POST", "", input).then((d) => d.item),
  update: (code: string, input: { nickname?: string; expiresAt?: string; notes?: Record<string, string> }) =>
    call<{ item: AdminDetail }>("PATCH", `/${code}`, input).then((d) => d.item),
  remove: (code: string) => call<{ deleted: true }>("DELETE", `/${code}`),
};

/** 2026-12-02 → "2026. 12. 2." 처럼 짧게 */
export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" });
}

/** <input type="date">용 YYYY-MM-DD (서울 시간) */
export function dateInputValue(iso: string): string {
  return new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
}

/** YYYY-MM-DD → 그날 서울 23:59:59 의 ISO */
export function endOfDaySeoul(day: string): string {
  return new Date(`${day}T23:59:59+09:00`).toISOString();
}
