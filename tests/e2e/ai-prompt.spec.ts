import { expect, test } from "@playwright/test";
import { asOwnerOf } from "./helpers";

const shots = "tests/e2e/__shots__";

test("T-84 [내 AI에게 더 물어보기] 위로받기 → 위로 프롬프트 복사 + 안내, 닉네임은 없다", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  await expect(page.getByRole("heading", { name: "✦ 내 AI에게 더 물어보기" })).toBeVisible();
  await page.getByRole("button", { name: /위로받기/ }).click();
  await expect(page.getByText("복사했어요. 쓰는 AI에 붙여 넣어 보세요")).toBeVisible();

  const copied = await page.evaluate(() => navigator.clipboard.readText());
  // Windows 클립보드는 줄바꿈을 \r\n으로 바꿔 돌려준다
  const lines = copied.split(/\r?\n/);
  expect(lines[0]).toBe("나는 연말을 맞아 올해를 돌아보고, 나를 이해하고, 내년을 약속하는 질문 25개에 답했어. 내 답은 아래와 같아.");
  const y = lines.indexOf("[올해의 기록]");
  const m = lines.indexOf("[나를 이해하는 시간]");
  const n = lines.indexOf("[내년의 약속]");
  expect(m - y - 2).toBe(10);
  expect(n - m - 2).toBe(5);
  expect(lines.slice(n + 1).filter((l) => l.startsWith("- "))).toHaveLength(10);
  expect(copied).toContain('- 내년에 꼭 경험하거나 도전해 보고 싶은 것: 긴 여행 ("제주 한 달 살기!")');
  expect(copied).not.toContain("하늘");
  expect(copied).toContain("[부탁: 위로]");

  // 응원받기를 누르면 다른 프롬프트
  await page.getByRole("button", { name: /응원받기/ }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("[부탁: 응원]");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("heading", { name: "✦ 내 AI에게 더 물어보기" }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${shots}/t84-ai-prompt-390.png` });
});

test("T-85 복사가 막히면 프롬프트 전문이 펼쳐지고 '아래 글을 길게 눌러 복사해 주세요'", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
  });
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  await page.getByRole("button", { name: /충고 듣기/ }).click();
  await expect(page.getByText("아래 글을 길게 눌러 복사해 주세요")).toBeVisible();
  const box = page.getByRole("textbox", { name: "AI에게 붙여 넣을 글" });
  await expect(box).toBeVisible();
  await expect(box).toHaveValue(/^나는 연말을 맞아/);
  await expect(box).toHaveValue(/\[부탁: 충고\]/);
  await expect(box).toHaveValue(/반말로 써 줘\.$/);
  await page.screenshot({ path: `${shots}/t85-ai-prompt-manual-pc.png`, fullPage: true });
});

test("남이 볼 때는 [내 AI에게 더 물어보기]가 없다", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  await expect(page.getByRole("heading", { name: "✦ 내 AI에게 더 물어보기" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /위로받기/ })).toHaveCount(0);
});
