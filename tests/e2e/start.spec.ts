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
    for (const stat of ["질문", "정도", "비교"]) {
      await expect(page.getByTestId("stats").getByText(stat)).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: `${shots}/t29-start-${label}.png`, fullPage: true });
  });
}

test("시작 화면의 닉네임 칸에 한글을 입력할 수 있다 (1단계: 버튼은 아직 이동하지 않음)", async ({ page }) => {
  await page.goto("/");
  const nick = page.getByLabel("부를 이름");
  await nick.click();
  await page.keyboard.insertText("하늘");
  await expect(nick).toHaveValue("하늘");
  await page.getByRole("button", { name: "편지 쓰기 시작" }).click();
  await expect(page).toHaveURL(/\/$/);
});
