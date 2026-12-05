import { expect, test } from "./fixtures";

const shots = "tests/e2e/__shots__";

for (const [label, size] of [
  ["mobile-390", { width: 390, height: 844 }],
  ["mobile-375", { width: 375, height: 812 }],
  ["pc-1280", { width: 1280, height: 800 }],
] as const) {
  test(`T-29 시작 화면이 ${label}에서 열린다`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/");
    await expect(page).toHaveTitle(/BYE 2026, HI 2027/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    await expect(page.getByRole("heading", { name: "올해의 나를 남겨요" })).toBeVisible();
    await expect(page.getByLabel("부를 이름")).toBeVisible();
    await expect(page.getByLabel("부를 이름")).toHaveAttribute("placeholder", "예: 김이름");
    await expect(page.getByRole("button", { name: "시작하기" })).toBeVisible();
    const stats = page.getByTestId("stats");
    for (const [value, label] of [["25", "질문"], ["30분", "정도"]]) {
      await expect(stats.getByText(value, { exact: true })).toBeVisible();
      await expect(stats.getByText(label, { exact: true })).toBeVisible();
    }
    await expect(stats.getByText("비교", { exact: true })).toHaveCount(0); // "2명 비교" 칸은 뺐다
    await expect(page.getByText("질문 25개에 고르기만 하면 돼요.")).toBeVisible();
    await expect(page.getByText("© 2026 @jin_i")).toBeVisible(); // 저작권 표기
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: `${shots}/t29-start-${label}.png`, fullPage: true });
  });
}
