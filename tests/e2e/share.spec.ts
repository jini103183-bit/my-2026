import { expect, test, type Page } from "@playwright/test";
import { asOwnerOf } from "./helpers";

const shots = "tests/e2e/__shots__";

async function openDialog(page: Page) {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  await page.getByRole("button", { name: "함께 나누고 싶은 사람에게 보내기" }).click();
  const dialog = page.getByRole("dialog", { name: "링크 보내기" });
  await expect(dialog).toBeVisible();
  return dialog;
}

test("T-16 [링크 보내기] → 안내 창: '이 링크를 받은 사람은 내 답을 볼 수 있어요.'와 결과 주소", async ({ page }) => {
  const dialog = await openDialog(page);
  await expect(dialog.getByText("이 링크를 받은 사람은 내 답을 볼 수 있어요.")).toBeVisible();
  await expect(dialog.getByText(/\/r\/fake-haneul$/)).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t16-share-dialog-390.png` });
});

test("T-70 안내 창에 30일 자동 삭제 안내", async ({ page }) => {
  const dialog = await openDialog(page);
  await expect(dialog.getByText("결과는 만든 날로부터 30일 뒤 자동으로 지워져요")).toBeVisible();
});

test("T-18 [취소]를 누르면 창이 닫히고 결과 화면에 그대로", async ({ page }) => {
  const dialog = await openDialog(page);
  await dialog.getByRole("button", { name: "취소" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText("FROM. MY 2026")).toBeVisible();
});

test("T-18 바깥을 누르거나 Esc를 눌러도 닫힌다", async ({ page }) => {
  let dialog = await openDialog(page);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await page.getByRole("button", { name: "함께 나누고 싶은 사람에게 보내기" }).click();
  dialog = page.getByRole("dialog", { name: "링크 보내기" });
  await expect(dialog).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(dialog).toHaveCount(0);
});

test("폰 공유 기능이 있으면 [부치기]로 공유 문구와 주소를 넘긴다", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { __shared: unknown[] }).__shared = [];
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async (data: unknown) => {
        (window as unknown as { __shared: unknown[] }).__shared.push(data);
      },
    });
  });
  const dialog = await openDialog(page);
  await dialog.getByRole("button", { name: "보내기", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  const shared = await page.evaluate(() => (window as unknown as { __shared: Array<Record<string, string>> }).__shared);
  expect(shared).toHaveLength(1);
  expect(shared[0].text).toBe("하늘의 2026 기록이 도착했어요. 나도 남겨 보고 같이 이야기해요.");
  expect(shared[0].url).toMatch(/\/r\/fake-haneul$/);
});

test("T-43 공유 기능이 없으면(PC) 링크를 복사하고 안내한다", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
  });
  const dialog = await openDialog(page);
  await dialog.getByRole("button", { name: "보내기", exact: true }).click();
  await expect(page.getByText("링크를 복사했어요. 카톡에 붙여넣어 보내 주세요")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/r\/fake-haneul$/);
  await page.screenshot({ path: `${shots}/t43-copied-pc.png` });
});

test("T-44 복사도 막히면 주소를 보여주고 '아래 주소를 길게 눌러 복사해 주세요'", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
  });
  const dialog = await openDialog(page);
  await dialog.getByRole("button", { name: "보내기", exact: true }).click();
  await expect(dialog.getByText("아래 주소를 길게 눌러 복사해 주세요")).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "기록 주소" })).toHaveValue(/\/r\/fake-haneul$/);
});

test("남이 볼 때는 [링크 보내기]가 없다", async ({ page }) => {
  await page.goto("/r/fake-haneul"); // 주인이 아닌 폰
  await expect(page.getByRole("button", { name: "함께 나누고 싶은 사람에게 보내기" })).toHaveCount(0);
});
