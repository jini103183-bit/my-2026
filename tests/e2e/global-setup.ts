import type { FullConfig } from "@playwright/test";

/**
 * 개발 서버는 화면을 처음 열 때 그 자리에서 만들고, 연습용 DB(PGlite)는 처음 쓸 때 켜지며 표를 만든다(약 5초).
 * 여러 테스트가 동시에 그 첫 순간을 기다리지 않도록, 테스트 전에 한 번씩 열어 둔다.
 */
export default async function globalSetup(config: FullConfig) {
  const base = config.projects[0].use.baseURL ?? "http://localhost:3000";
  const warm = [
    ["GET", "/"],
    ["GET", "/q"],
    ["GET", "/r/fake-haneul"],
    ["GET", "/r/zzzzzzzzzzzz"], // 형식은 맞지만 없는 번호 → DB를 켜고 404
    ["POST", "/api/results"], // 빈 요청 → 400, 저장 경로를 미리 만든다
    ["GET", "/api/results/zzzzzzzzzzzz"], // API 쪽에서도 DB를 한 번 연다 → 404
  ] as const;
  for (const [method, path] of warm) {
    await fetch(base + path, { method, body: method === "POST" ? "{}" : undefined }).catch(() => undefined);
  }
}
