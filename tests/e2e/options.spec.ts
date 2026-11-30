import { expect, test, type Page } from "@playwright/test";
import { startLetter } from "./helpers";

const shots = "tests/e2e/__shots__";
const opt = (page: Page, label: string) => page.getByRole("button", { name: label, exact: true });

// 2번 보기 질문 "스스로에게 가장 자주 했던 말은?"으로 이동
test.beforeEach(async ({ page }) => {
  await startLetter(page);
  await opt(page, "성장").click();
  await page.getByRole("button", { name: "다음" }).click();
  await expect(page.getByRole("heading", { name: "스스로에게 가장 자주 했던 말은?" })).toBeVisible();
});

test("보기 질문은 보기들을 한 줄에 하나씩 세로 목록으로 보여준다", async ({ page }) => {
  const group = page.getByRole("group", { name: "스스로에게 가장 자주 했던 말은?" });
  await expect(group.getByRole("button")).toHaveCount(12);
  const boxes = await Promise.all(["괜찮아", "일단 해보자", "피곤해"].map((l) => opt(page, l).boundingBox()));
  expect(boxes[0]!.x).toBeCloseTo(boxes[1]!.x, 0);
  expect(boxes[1]!.y).toBeGreaterThan(boxes[0]!.y);
  expect(boxes[2]!.y).toBeGreaterThan(boxes[1]!.y);
});

test("T-04 보기 2개를 고르면 둘 다 강조되고 '선택 2 / 3', 하나를 다시 누르면 풀린다", async ({ page }) => {
  await opt(page, "할 수 있어").click();
  await opt(page, "괜찮아").click();
  await expect(opt(page, "할 수 있어")).toHaveAttribute("aria-pressed", "true");
  await expect(opt(page, "괜찮아")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("선택 2 / 3")).toBeVisible();
  await expect(page.getByRole("button", { name: "다음" })).toBeEnabled();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t04-options-390.png`, fullPage: true });
  await opt(page, "괜찮아").click();
  await expect(opt(page, "괜찮아")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("선택 1 / 3")).toBeVisible();
});

test("T-36 보기를 하나도 안 고르면 [다음]이 흐리고 '하나 이상 고르거나 한마디를 적어 주세요'", async ({ page }) => {
  await expect(page.getByRole("button", { name: "다음" })).toBeDisabled();
  await expect(page.getByText("하나 이상 고르거나 한마디를 적어 주세요")).toBeVisible();
});

test("T-35 보기 질문에서도 4번째는 거절하고 안내한다", async ({ page }) => {
  for (const l of ["괜찮아", "할 수 있어", "오늘은 쉬자"]) await opt(page, l).click();
  await opt(page, "피곤해").click();
  await expect(opt(page, "피곤해")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("선택 3 / 3")).toBeVisible();
  await expect(page.getByText("3개까지 고를 수 있어요. 바꾸려면 하나를 먼저 빼 주세요")).toBeVisible();
  await page.screenshot({ path: `${shots}/t35-options-pc.png` });
});
