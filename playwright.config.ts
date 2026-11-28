import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./tests/e2e",
  // 배포 주소를 줄 때는 배포 확인용(deploy.spec)만, 아니면 그 파일을 뺀 전부
  testMatch: process.env.PLAYWRIGHT_BASE_URL ? /deploy.spec.ts$/ : /.*.spec.ts$/,
  testIgnore: process.env.PLAYWRIGHT_BASE_URL ? [] : [/deploy.spec.ts$/],
  globalSetup: process.env.PLAYWRIGHT_BASE_URL ? undefined : "./tests/e2e/global-setup.ts",
  fullyParallel: true,
  // 개발 서버는 화면을 그때그때 만들어서 동시에 많이 열면 느리다. 내 컴퓨터에서는 2개씩만, 배포 주소에서는 기본값.
  workers: process.env.PLAYWRIGHT_BASE_URL ? undefined : 2,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        // 매번 새 연습용 DB로 시작한다 (지난번에 강제로 끈 서버가 남긴 파일 때문에 망가지지 않게)
        command: `node -e "require('fs').rmSync('.data/e2e',{recursive:true,force:true})" && npm run dev`,
        url: baseURL,
        reuseExistingServer: true,
        timeout: 180_000,
        // 테스트는 연습용 DB(PGlite)만 쓴다. 실제 Neon에는 쓰지 않는다.
        // 모든 테스트가 같은 주소(내 컴퓨터)에서 저장을 많이 해서, 요청 제한을 1000배로 늘린다. 제한 자체는 단위 테스트로 확인한다.
        env: { DATABASE_URL: "pglite:./.data/e2e", RATE_LIMIT_SCALE: "1000" },
        stdout: "pipe",
      },
});
