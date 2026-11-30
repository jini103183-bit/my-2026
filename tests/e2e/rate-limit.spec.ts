import { expect, test } from "@playwright/test";
import { answerAll } from "./helpers";

// 실제 한도(1분 10번 저장)는 단위 테스트(tests/unit/rate-limit.test.ts)에서 확인한다.
// 여기서는 서버가 429를 돌려줄 때 화면이 그 안내를 보여주는지 본다.
test("T-50 저장이 너무 잦아 429가 오면 '잠시 후 다시 시도해 주세요.', 답은 그대로", async ({ page }) => {
  await answerAll(page, "하늘");
  await page.route("**/api/results", (route) =>
    route.fulfill({
      status: 429,
      contentType: "application/json",
      body: JSON.stringify({ error: "TOO_MANY_REQUESTS", message: "잠시 후 다시 시도해 주세요." }),
    }),
  );
  await page.getByRole("button", { name: "영수증 뽑기" }).click();
  await expect(page.getByText("잠시 후 다시 시도해 주세요.")).toBeVisible();
  await expect(page.getByText("내년의 약속 · 10 / 10")).toBeVisible();
  await expect(page.getByRole("button", { name: "다시 시도" })).toBeVisible();
});
