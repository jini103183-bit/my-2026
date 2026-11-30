import { expect, test, type Page } from "@playwright/test";
import { startLetter } from "./helpers";

const shots = "tests/e2e/__shots__";
const THREE = ["성장", "롤러코스터", "쉼표"];

const choice = (page: Page, label: string) => page.getByRole("button", { name: label, exact: true });

test.beforeEach(async ({ page }) => {
  await startLetter(page);
});

test("1번 질문 위에 '올해의 기록 · 1 / 10' 라벨, 제목에는 '올해'가 없다 (T-81)", async ({ page }) => {
  await expect(page.getByText("올해의 기록 · 1 / 10")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).not.toContainText(/올해|내년/);
  await expect(page.getByText("최대 3개")).toBeVisible();
});

test("T-02 단어 3개를 고르면 '선택 3 / 3'과 강조, [다음]이 눌린다", async ({ page }) => {
  for (const w of THREE) await choice(page, w).click();
  await expect(page.getByText("선택 3 / 3")).toBeVisible();
  for (const w of THREE) await expect(choice(page, w)).toHaveAttribute("aria-pressed", "true");
  await expect(choice(page, "버팀")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("button", { name: "다음" })).toBeEnabled();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t02-words-390.png`, fullPage: true });
});

test("T-03 고른 단어를 다시 누르면 풀리고 '선택 2 / 3'이 된다", async ({ page }) => {
  for (const w of THREE) await choice(page, w).click();
  await choice(page, "롤러코스터").click();
  await expect(choice(page, "롤러코스터")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("선택 2 / 3")).toBeVisible();
});

test("T-34 하나도 안 고르고 한마디도 없으면 [다음]이 흐리고 '하나 이상 고르거나 한마디를 적어 주세요'", async ({ page }) => {
  await expect(page.getByRole("button", { name: "다음" })).toBeDisabled();
  await expect(page.getByText("하나 이상 고르거나 한마디를 적어 주세요")).toBeVisible();
  await choice(page, "성장").click();
  await expect(page.getByRole("button", { name: "다음" })).toBeEnabled();
});

test("T-35 3개 고른 뒤 4번째를 누르면 선택되지 않고 안내가 보인다", async ({ page }) => {
  for (const w of THREE) await choice(page, w).click();
  await choice(page, "버팀").click();
  await expect(choice(page, "버팀")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("선택 3 / 3")).toBeVisible();
  await expect(page.getByText("3개까지 고를 수 있어요. 바꾸려면 하나를 먼저 빼 주세요")).toBeVisible();
  await page.screenshot({ path: `${shots}/t35-full-pc.png` });
});

test("[다음]을 누르면 2번 '스스로에게 가장 자주 했던 말은?'과 '올해의 기록 · 2 / 10'", async ({ page }) => {
  await choice(page, "성장").click();
  await page.getByRole("button", { name: "다음" }).click();
  await expect(page.getByRole("heading", { name: "스스로에게 가장 자주 했던 말은?" })).toBeVisible();
  await expect(page.getByText("올해의 기록 · 2 / 10")).toBeVisible();
});

test("고르지 않고 한마디만 적어도 [다음]으로 넘어간다", async ({ page }) => {
  await expect(page.getByRole("button", { name: "다음" })).toBeDisabled();
  await page.getByLabel("한마디 덧붙이기").fill("말로 다 못 해");
  await expect(page.getByText("하나 이상 고르거나 한마디를 적어 주세요")).toHaveCount(0);
  await page.getByRole("button", { name: "다음" }).click();
  await expect(page.getByRole("heading", { name: "스스로에게 가장 자주 했던 말은?" })).toBeVisible();
});
