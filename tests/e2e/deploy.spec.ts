import { expect, test, type Page } from "@playwright/test";
import { answerAll } from "./helpers";

// 배포 주소 확인용 (PLAYWRIGHT_BASE_URL을 줄 때만 실행). 실제 DB에 편지를 쓰므로 끝에 모두 지운다.
// 배포에서는 저장이 1분에 10번으로 제한되고 가짜 편지(fake-*)가 꺼져 있어서, 로컬 전체 테스트 대신 이 흐름만 돈다.
const shots = "tests/e2e/__shots__/deploy";
test.describe.configure({ mode: "serial", timeout: 180_000 });

/** 화면에는 지우기 버튼이 없어서(2026-12-01), 이 폰에 기억된 비밀값으로 지우기 API(A-05)를 직접 부른다 */
async function deleteMine(page: Page) {
  const status = await page.evaluate(async () => {
    const mine = JSON.parse(localStorage.getItem("my2026.mine")!);
    const res = await fetch(`/api/results/${mine.shareCode}`, { method: "DELETE", headers: { "x-owner-token": mine.ownerToken } });
    return res.status;
  });
  expect(status).toBe(200);
}

for (const [label, size] of [
  ["375", { width: 375, height: 812 }],
  ["390", { width: 390, height: 844 }],
  ["1280", { width: 1280, height: 800 }],
] as const) {
  test(`T-29 시작 화면 ${label}px: 옆으로 밀리지 않음`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "올해의 나를 남겨요" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: `${shots}/start-${label}.png`, fullPage: true });
  });
}

test("T-30 다크 모드 폰에서도 하늘빛 바탕 위 흰 영수증에 남색 글씨로 읽힌다", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const colors = await page.evaluate(() => {
    const body = getComputedStyle(document.body);
    const h1 = getComputedStyle(document.querySelector("h1")!);
    return { bg: body.backgroundColor, text: h1.color };
  });
  expect(colors.bg).toBe("rgb(227, 240, 246)");
  expect(colors.text).toBe("rgb(31, 42, 68)");
  await page.screenshot({ path: `${shots}/dark-390.png` });
});

test("배포에서는 가짜 편지(fake-*)가 열리지 않는다", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  await expect(page.getByText("이 링크를 찾을 수 없어요. 받은 링크를 다시 확인해 주세요.")).toBeVisible();
});

test("핵심 흐름: 하늘 저장 → 공유 창 → 별이 답장 → 서로의 비교 → 둘 다 지우기", async ({ browser }) => {
  // 하늘
  const hctx = await browser.newContext();
  const h = await hctx.newPage();
  await answerAll(h, "하늘");
  await h.getByRole("button", { name: "영수증 뽑기" }).click();
  await expect(h).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  const haneulUrl = h.url();
  await expect(h.getByRole("article", { name: "하늘의 2026 기록" })).toBeVisible();
  await h.getByRole("button", { name: "함께 나누기" }).click();
  await expect(h.getByRole("dialog", { name: "링크 보내기" }).getByText(haneulUrl)).toBeVisible();
  await h.keyboard.press("Escape");

  // 별: 하늘의 링크 → ③-다 → [나도 해 보기] → 저장
  const bctx = await browser.newContext();
  const b = await bctx.newPage();
  await b.goto(haneulUrl);
  await expect(b.getByRole("region", { name: "💬 하늘에게 물어봐 주세요" })).toBeVisible();
  await b.getByRole("button", { name: "나도 해 보기" }).click();
  await expect(b.getByText("하늘이 보낸 질문이에요")).toBeVisible();
  await answerAll(b, "별", 1);
  await b.getByRole("button", { name: "영수증 뽑기" }).click();
  await expect(b).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  await expect(b.getByRole("region", { name: "별 & 하늘" })).toBeVisible();
  await b.setViewportSize({ width: 390, height: 844 });
  await b.screenshot({ path: `${shots}/byeol-letter-390.png`, fullPage: true });

  // 하늘의 편지에도 비교
  await h.reload();
  await expect(h.getByRole("region", { name: "하늘 & 별" })).toBeVisible();

  // 정리: 둘 다 지우기 → 링크는 찾을 수 없음
  await deleteMine(h);
  await deleteMine(b);
  await h.goto(haneulUrl);
  await expect(h.getByText("이 링크를 찾을 수 없어요. 받은 링크를 다시 확인해 주세요.")).toBeVisible();
  await Promise.all([hctx.close(), bctx.close()]);
});
