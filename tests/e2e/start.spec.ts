import { expect, test } from "@playwright/test";

const shots = "tests/e2e/__shots__";

for (const [label, size] of [
  ["mobile-390", { width: 390, height: 844 }],
  ["mobile-375", { width: 375, height: 812 }],
  ["pc-1280", { width: 1280, height: 800 }],
] as const) {
  test(`T-29 시작 화면이 ${label}에서 열린다`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/");
    await expect(page).toHaveTitle(/나의 2026/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    await expect(page.getByRole("heading", { name: "올해의 나에게 편지를 써요" })).toBeVisible();
    await expect(page.getByLabel("부를 이름")).toBeVisible();
    await expect(page.getByLabel("부를 이름")).toHaveAttribute("placeholder", "예: 하늘");
    await expect(page.getByRole("button", { name: "편지 쓰기 시작" })).toBeVisible();
    const stats = page.getByTestId("stats");
    for (const [value, label] of [["20", "질문"], ["15분", "정도"], ["2명", "비교"]]) {
      await expect(stats.getByText(value, { exact: true })).toBeVisible();
      await expect(stats.getByText(label, { exact: true })).toBeVisible();
    }
    await expect(page.getByText("질문 20개에 고르기만 하면 돼요.")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: `${shots}/t29-start-${label}.png`, fullPage: true });
  });
}
