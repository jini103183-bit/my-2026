import { expect, test } from "@playwright/test";
import { answerAll, asOwnerOf } from "./helpers";

const shots = "tests/e2e/__shots__";

test("T-19 결과 없는 폰에서 남의 링크 → ③-다: 편지, '하늘에게 물어봐 주세요', [나도 해 보기], 비교 없음", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  await expect(page.getByRole("article", { name: "하늘의 2026 기록" })).toBeVisible();
  await expect(page.getByRole("region", { name: "💬 하늘에게 물어봐 주세요" })).toBeVisible();
  await expect(page.getByRole("button", { name: "나도 해 보기" })).toBeVisible();
  await expect(page.getByRole("region", { name: /&/ })).toHaveCount(0);
  await expect(page.getByText("링크를 보내서 같이 해보면 여기에 비교가 생겨요")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "나도 해 보기" }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${shots}/t19-other-only-390.png` });
});

test("T-55 남의 화면에는 [링크 보내기]·[내 AI에게 더 물어보기] 대신 [나도 해 보기]", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  await expect(page.getByRole("button", { name: "나도 해 보기" })).toBeVisible();
  await expect(page.getByRole("button", { name: "함께 나누고 싶은 사람에게 보내기" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "✦ 내 AI에게 더 물어보기" })).toHaveCount(0);
});

test("③-나 내 결과가 있는 폰에서 남의 링크 → 비교 자리 + [내 기록 보기], 부치기·AI 버튼 없음 (T-86)", async ({ page }) => {
  await asOwnerOf(page, "fake-byeol");
  await page.goto("/r/fake-haneul");
  await expect(page.getByRole("region", { name: "💬 하늘에게 물어봐 주세요" })).toBeVisible();
  await expect(page.getByRole("button", { name: "내 기록 보기" })).toBeVisible();
  await expect(page.getByRole("button", { name: "함께 나누고 싶은 사람에게 보내기" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "✦ 내 AI에게 더 물어보기" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "나도 해 보기" })).toHaveCount(0);
  await page.getByRole("button", { name: "내 기록 보기" }).click();
  await expect(page).toHaveURL(/\/r\/fake-byeol$/);
  await expect(page.getByRole("button", { name: "함께 나누고 싶은 사람에게 보내기" })).toBeVisible(); // 이제 ③-가
});

test("T-86 [내 AI에게 더 물어보기]는 ③-가에만", async ({ page }) => {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  await expect(page.getByRole("heading", { name: "✦ 내 AI에게 더 물어보기" })).toBeVisible();
});

test("T-40 없는 링크 → '이 링크를 찾을 수 없어요…' + [처음 화면으로]", async ({ page }) => {
  await page.goto("/r/zzzzzzzzzzzz");
  await expect(page.getByText("이 링크를 찾을 수 없어요. 받은 링크를 다시 확인해 주세요.")).toBeVisible();
  await page.screenshot({ path: `${shots}/t40-not-found-pc.png` });
  await page.getByRole("link", { name: "처음 화면으로" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("모양이 이상한 주소도 같은 안내", async ({ page }) => {
  await page.goto("/r/abc");
  await expect(page.getByText("이 링크를 찾을 수 없어요. 받은 링크를 다시 확인해 주세요.")).toBeVisible();
});

test("T-61·T-62 내가 저장한 편지: 내 폰에서는 ③-가, 다른 폰(다른 브라우저)에서는 ③-다", async ({ page, browser }) => {
  await answerAll(page, "하늘");
  await page.getByRole("button", { name: "영수증 뽑기" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  const url = page.url();

  // T-62 같은 폰(폰을 건네 보여주기 포함): 내 편지 화면
  await page.reload();
  await expect(page.getByRole("button", { name: "함께 나누고 싶은 사람에게 보내기" })).toBeVisible();

  // T-61 다른 폰: 주인이라도 이 폰엔 기억이 없으니 ③-다
  const other = await browser.newContext();
  const p2 = await other.newPage();
  await p2.goto(url);
  await expect(p2.getByRole("article", { name: "하늘의 2026 기록" })).toBeVisible();
  await expect(p2.getByRole("button", { name: "나도 해 보기" })).toBeVisible();
  await expect(p2.getByRole("button", { name: "함께 나누고 싶은 사람에게 보내기" })).toHaveCount(0);
  await other.close();
});

for (const path of ["/r/zzzzzzzzzzzz", "/r/abc", "/r/fake-haneul"]) {
  test(`${path}를 열 때 콘솔 오류·경고가 없다`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text().slice(0, 300)}`);
    });
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1000);
    expect(problems).toEqual([]);
  });
}
