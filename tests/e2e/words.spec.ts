import { expect, test, type Page } from "@playwright/test";

const shots = "tests/e2e/__shots__";
const FIVE = ["용기", "쉼", "배움", "관계", "꾸준함"];

const word = (page: Page, w: string) => page.getByRole("button", { name: w, exact: true });

test.beforeEach(async ({ page }) => {
  await page.goto("/q");
  await expect(page.getByRole("heading", { name: "올해 나를 채운 단어" })).toBeVisible();
});

test("T-02 올해 단어 5개를 고르면 '선택 5 / 5'와 강조, [다음]이 눌린다", async ({ page }) => {
  for (const w of FIVE) await word(page, w).click();
  await expect(page.getByText("선택 5 / 5")).toBeVisible();
  for (const w of FIVE) await expect(word(page, w)).toHaveAttribute("aria-pressed", "true");
  await expect(word(page, "도전")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("button", { name: "다음" })).toBeEnabled();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t02-words-390.png`, fullPage: true });
});

test("T-03 고른 단어를 다시 누르면 선택이 풀리고 '선택 4 / 5'가 된다", async ({ page }) => {
  for (const w of FIVE) await word(page, w).click();
  await word(page, "배움").click();
  await expect(word(page, "배움")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("선택 4 / 5")).toBeVisible();
});

test("T-34 3개만 고르면 [다음]이 흐리고 '단어를 2개 더 골라 주세요'", async ({ page }) => {
  for (const w of FIVE.slice(0, 3)) await word(page, w).click();
  await expect(page.getByRole("button", { name: "다음" })).toBeDisabled();
  await expect(page.getByText("단어를 2개 더 골라 주세요")).toBeVisible();
});

test("T-35 5개 고른 뒤 6번째를 누르면 선택되지 않고 안내가 보인다", async ({ page }) => {
  for (const w of FIVE) await word(page, w).click();
  await word(page, "도전").click();
  await expect(word(page, "도전")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("선택 5 / 5")).toBeVisible();
  await expect(page.getByText("5개까지 고를 수 있어요. 바꾸려면 하나를 먼저 빼 주세요")).toBeVisible();
  await page.screenshot({ path: `${shots}/t35-full-pc.png` });
});
