import { expect, test, type Browser } from "@playwright/test";
import { answerAll } from "./helpers";

const shots = "tests/e2e/__shots__";

// 두 사람이 각각 질문 20개를 끝까지 쓰는 긴 흐름
test.describe.configure({ timeout: 90_000 });

/** 하늘이 다른 폰(브라우저)에서 편지를 저장하고, 그 링크와 결과 번호를 돌려준다 */
async function haneulLetter(browser: Browser) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await answerAll(page, "하늘");
  await page.getByRole("button", { name: "편지 완성하기" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  const url = page.url();
  await ctx.close();
  return { url, code: url.split("/r/")[1] };
}

test("T-20 남의 편지에서 [나도 답장 쓰기] → 시작 화면에 '하늘이 보낸 질문이에요'", async ({ page, browser }) => {
  const { url } = await haneulLetter(browser);
  await page.goto(url);
  await page.getByRole("button", { name: "나도 답장 쓰기" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("하늘이 보낸 질문이에요")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t20-invited-390.png` });
});

test("T-21 초대받아 끝까지 쓰면 저장 응답의 pairedWith에 하늘이 들어간다", async ({ page, browser }) => {
  const { url, code } = await haneulLetter(browser);
  await page.goto(url);
  await page.getByRole("button", { name: "나도 답장 쓰기" }).click();
  await expect(page.getByText("하늘이 보낸 질문이에요")).toBeVisible();

  await answerAll(page, "별");
  const saved = page.waitForResponse((r) => r.url().endsWith("/api/results") && r.request().method() === "POST");
  await page.getByRole("button", { name: "편지 완성하기" }).click();
  const body = await (await saved).json();
  expect(body.pairedWith).toEqual([code]);
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  await expect(page.getByRole("article", { name: "별에게 온 편지" })).toBeVisible();

  // 저장한 뒤에는 초대 안내가 사라진다
  await page.goto("/");
  await expect(page.getByText("하늘이 보낸 질문이에요")).toHaveCount(0);
});

test("T-45 초대한 편지가 없어졌으면 안내 없이 시작하고, 저장은 되며 비교 짝은 없다", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("my2026.invitedBy", "zzzzzzzzzzzz"));
  await page.goto("/");
  await expect(page.getByLabel("부를 이름")).toBeVisible();
  await expect(page.getByText(/보낸 질문이에요/)).toHaveCount(0);

  await answerAll(page, "별");
  const saved = page.waitForResponse((r) => r.url().endsWith("/api/results") && r.request().method() === "POST");
  await page.getByRole("button", { name: "편지 완성하기" }).click();
  const res = await saved;
  expect(res.status()).toBe(201);
  expect((await res.json()).pairedWith).toEqual([]);
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
});
