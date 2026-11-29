import { expect, test, type Page } from "@playwright/test";
import { answerAll, asOwnerOf, writeLetter } from "./helpers";

const shots = "tests/e2e/__shots__";
test.describe.configure({ timeout: 120_000 });

/** 이 폰에서 편지를 써서 저장하고 내 편지 화면에 머문다 */
async function saveHere(page: Page, nickname = "하늘") {
  await answerAll(page, nickname);
  await page.getByRole("button", { name: "영수증 뽑기" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  await expect(page.getByRole("button", { name: "영수증 공유하기" })).toBeVisible();
  return page.url();
}

const dialogOf = (page: Page) => page.getByRole("alertdialog", { name: "내 영수증을 지울까요?" });

test("T-64·T-65 [내 영수증 지우기] → 확인 창, [취소]면 그대로", async ({ page }) => {
  const url = await saveHere(page);
  await page.getByRole("button", { name: "내 영수증 지우기" }).click();
  const dialog = dialogOf(page);
  await expect(dialog.getByText("지우면 링크와 비교가 모두 사라지고 되살릴 수 없어요.")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t64-delete-dialog-390.png` });
  await dialog.getByRole("button", { name: "취소" }).click();
  await expect(dialog).toHaveCount(0);
  await page.goto(url);
  await expect(page.getByRole("article")).toBeVisible();
});

test("T-66·T-67·T-69 [지우기] → 시작 화면 '영수증을 지웠어요', 링크는 찾을 수 없음, 다시 쓸 수 있음", async ({ page }) => {
  const url = await saveHere(page);
  await page.getByRole("button", { name: "내 영수증 지우기" }).click();
  await dialogOf(page).getByRole("button", { name: "지우기", exact: true }).click();
  await expect(page).toHaveURL(/\/(\?.*)?$/);
  await expect(page.getByText("영수증을 지웠어요")).toBeVisible();
  await expect(page.getByRole("button", { name: "내 영수증 보기" })).toHaveCount(0);

  await page.goto(url);
  await expect(page.getByText("이 링크를 찾을 수 없어요. 받은 링크를 다시 확인해 주세요.")).toBeVisible();

  const again = await saveHere(page, "하늘"); // T-69
  expect(again).not.toBe(url);
});

test("T-68 하늘이 지우면 별의 편지에서 '별 & 하늘' 비교가 사라진다", async ({ page, browser }) => {
  const haneulUrl = await saveHere(page, "하늘");
  const byeol = await writeLetter(browser, "별", 0, haneulUrl);
  const bp = await byeol.ctx.newPage();
  await bp.goto(byeol.url);
  await expect(bp.getByRole("region", { name: "별 & 하늘" })).toBeVisible();

  await page.goto(haneulUrl);
  await page.getByRole("button", { name: "내 영수증 지우기" }).click();
  await dialogOf(page).getByRole("button", { name: "지우기", exact: true }).click();
  await expect(page.getByText("영수증을 지웠어요")).toBeVisible();

  await bp.reload();
  await expect(bp.getByRole("article", { name: "별의 2026 영수증" })).toBeVisible(); // T-75 별의 편지는 그대로
  await expect(bp.getByRole("region", { name: "별 & 하늘" })).toHaveCount(0);
  await expect(bp.getByText("링크를 보내서 같이 해보면 여기에 비교가 생겨요")).toBeVisible();
  await byeol.ctx.close();
});

test("T-73 지우는 중 인터넷이 끊기면 안내, 편지는 그대로", async ({ page, context }) => {
  const url = await saveHere(page);
  await page.getByRole("button", { name: "내 영수증 지우기" }).click();
  await context.setOffline(true);
  await dialogOf(page).getByRole("button", { name: "지우기", exact: true }).click();
  await expect(dialogOf(page).getByText("지우지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.")).toBeVisible();
  await expect(dialogOf(page).getByRole("button", { name: "다시 시도" })).toBeVisible();
  await context.setOffline(false);
  await page.goto(url);
  await expect(page.getByRole("article")).toBeVisible();
});

test("T-74 다른 탭에서 이미 지웠으면 '이미 지워진 영수증이에요' 후 시작 화면", async ({ page, context }) => {
  const url = await saveHere(page);
  const other = await context.newPage();
  await other.goto(url);
  await other.getByRole("button", { name: "내 영수증 지우기" }).click();
  await dialogOf(other).getByRole("button", { name: "지우기", exact: true }).click();
  await expect(other.getByText("영수증을 지웠어요")).toBeVisible();

  await page.getByRole("button", { name: "내 영수증 지우기" }).click();
  await dialogOf(page).getByRole("button", { name: "지우기", exact: true }).click();
  await expect(page.getByText("이미 지워진 영수증이에요")).toBeVisible();
  await expect(page).toHaveURL(/\/(\?.*)?$/);
});

test("T-78 남의 편지 화면(③-나, ③-다)에는 [내 영수증 지우기]가 없다", async ({ page }) => {
  await page.goto("/r/fake-haneul"); // ③-다
  await expect(page.getByRole("button", { name: "나도 정산하기" })).toBeVisible();
  await expect(page.getByRole("button", { name: "내 영수증 지우기" })).toHaveCount(0);
  await asOwnerOf(page, "fake-byeol");
  await page.goto("/r/fake-haneul"); // ③-나
  await expect(page.getByRole("button", { name: "내 영수증 보기" })).toBeVisible();
  await expect(page.getByRole("button", { name: "내 영수증 지우기" })).toHaveCount(0);
});
