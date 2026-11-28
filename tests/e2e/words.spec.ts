import { expect, test, type Page } from "@playwright/test";

const shots = "tests/e2e/__shots__";
const THREE = ["첫눈", "짙은 안개", "늦여름 햇빛"];

const choice = (page: Page, label: string) => page.getByRole("button", { name: label, exact: true });

test.beforeEach(async ({ page }) => {
  await page.goto("/q");
  await expect(page.getByRole("heading", { name: "날씨로 말하면?" })).toBeVisible();
});

test("1번 질문 위에 '올해 · 1 / 10' 라벨, 제목에는 '올해'가 없다 (T-81)", async ({ page }) => {
  await expect(page.getByText("올해 · 1 / 10")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).not.toContainText(/올해|내년/);
  await expect(page.getByText("최대 3개")).toBeVisible();
});

test("T-02 단어 3개를 고르면 '선택 3 / 3'과 강조, [다음]이 눌린다", async ({ page }) => {
  for (const w of THREE) await choice(page, w).click();
  await expect(page.getByText("선택 3 / 3")).toBeVisible();
  for (const w of THREE) await expect(choice(page, w)).toHaveAttribute("aria-pressed", "true");
  await expect(choice(page, "소나기")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("button", { name: "다음" })).toBeEnabled();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t02-words-390.png`, fullPage: true });
});

test("T-03 고른 단어를 다시 누르면 풀리고 '선택 2 / 3'이 된다", async ({ page }) => {
  for (const w of THREE) await choice(page, w).click();
  await choice(page, "짙은 안개").click();
  await expect(choice(page, "짙은 안개")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("선택 2 / 3")).toBeVisible();
});

test("T-34 하나도 안 고르면 [다음]이 흐리고 '마음에 가까운 걸 하나 이상 골라 주세요'", async ({ page }) => {
  await expect(page.getByRole("button", { name: "다음" })).toBeDisabled();
  await expect(page.getByText("마음에 가까운 걸 하나 이상 골라 주세요")).toBeVisible();
  await choice(page, "첫눈").click();
  await expect(page.getByRole("button", { name: "다음" })).toBeEnabled();
});

test("T-35 3개 고른 뒤 4번째를 누르면 선택되지 않고 안내가 보인다", async ({ page }) => {
  for (const w of THREE) await choice(page, w).click();
  await choice(page, "소나기").click();
  await expect(choice(page, "소나기")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("선택 3 / 3")).toBeVisible();
  await expect(page.getByText("3개까지 고를 수 있어요. 바꾸려면 하나를 먼저 빼 주세요")).toBeVisible();
  await page.screenshot({ path: `${shots}/t35-full-pc.png` });
});

test("[다음]을 누르면 2번 '가장 많이 한 말은?'과 '올해 · 2 / 10'", async ({ page }) => {
  await choice(page, "첫눈").click();
  await page.getByRole("button", { name: "다음" }).click();
  await expect(page.getByRole("heading", { name: "가장 많이 한 말은?" })).toBeVisible();
  await expect(page.getByText("올해 · 2 / 10")).toBeVisible();
});
