import { expect, test, type Browser, type BrowserContext } from "@playwright/test";
import { answerAll } from "./helpers";

const shots = "tests/e2e/__shots__";

// 두 사람이 각각 편지를 끝까지 쓰는 긴 흐름
test.describe.configure({ timeout: 120_000 });

/** 새 폰(브라우저)에서 편지를 써서 저장한다. 그 폰과 기록 주소를 돌려준다. */
async function writeLetter(browser: Browser, nickname: string): Promise<{ ctx: BrowserContext; url: string }> {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await answerAll(page, nickname);
  await page.getByRole("button", { name: "영수증 뽑기" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  const url = page.url();
  await page.close();
  return { ctx, url };
}

test("T-22·T-28·T-27·T-54 내 편지가 있는 폰에서 남의 링크 → 짝이 생기고 비교 상자, 다시 열어도 하나", async ({ browser }) => {
  const haneul = await writeLetter(browser, "하늘");
  const byeol = await writeLetter(browser, "별");

  // T-22 하늘의 폰에서 별의 링크
  const page = await haneul.ctx.newPage();
  const paired = page.waitForResponse((r) => r.url().endsWith("/api/pairs"));
  await page.goto(byeol.url);
  expect((await paired).status()).toBe(201);
  await expect(page.getByRole("article", { name: "별의 2026 기록" })).toBeVisible();
  const box = page.getByRole("region", { name: "하늘 & 별" });
  await expect(box).toBeVisible();
  await expect(box.getByRole("list", { name: "🤝 둘 다 고른 것" }).getByRole("listitem")).toHaveCount(24); // 둘 다 첫 번째 선택지 (25번 직접 쓰기는 비교하지 않음)
  await page.setViewportSize({ width: 390, height: 844 });
  await box.scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${shots}/t22-pair-390.png` });

  // T-28 다시 열어도 짝은 하나, 응답은 200
  const again = page.waitForResponse((r) => r.url().endsWith("/api/pairs"));
  await page.reload();
  const res = await again;
  expect(res.status()).toBe(200);
  expect(await res.json()).toEqual({ paired: true, alreadyPaired: true });
  await expect(page.getByRole("region", { name: "하늘 & 별" })).toHaveCount(1);

  // T-27 ③-나에서 [내 기록 보기] → 내 편지(③-가)
  await page.getByRole("button", { name: "내 기록 보기" }).click();
  await expect(page).toHaveURL(haneul.url);
  await expect(page.getByRole("button", { name: "함께 나누고 싶은 사람에게 보내기" })).toBeVisible();

  // T-54 결과가 없는 폰에서 하늘의 링크: 비교 상자도, 별의 답도 없다
  const stranger = await browser.newContext();
  const p3 = await stranger.newPage();
  let pairCalls = 0;
  p3.on("request", (r) => r.url().endsWith("/api/pairs") && pairCalls++);
  await p3.goto(haneul.url);
  await expect(p3.getByRole("button", { name: "나도 해 보기" })).toBeVisible();
  await expect(p3.getByRole("region", { name: /&/ })).toHaveCount(0);
  await expect(p3.getByText("별:")).toHaveCount(0);
  expect(pairCalls).toBe(0);

  await Promise.all([haneul.ctx.close(), byeol.ctx.close(), stranger.close()]);
});

test("짝 만들기에 실패해도 남의 편지는 그대로 보이고 비교 자리에 안내", async ({ browser }) => {
  const haneul = await writeLetter(browser, "하늘");
  const page = await haneul.ctx.newPage();
  await page.route("**/api/pairs", (route) => route.fulfill({ status: 500, body: "{}" }));
  await page.goto("/r/fake-byeol");
  await expect(page.getByRole("article", { name: "별의 2026 기록" })).toBeVisible();
  await expect(page.getByText("비교를 불러오지 못했어요.")).toBeVisible();
  await haneul.ctx.close();
});
