import { expect, test } from "./fixtures";
import { asOwnerOf } from "./helpers";

const shots = "tests/e2e/__shots__";

test("T-13 결과 영수증: DATE·NAME → 품목 6개 → WORD OF THE YEAR + 도장 → 1월 1일 0시의 노래, 편지는 없다", async ({ page }) => {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  const receipt = page.getByRole("article", { name: "하늘의 2026 기록" });
  await expect(receipt).toBeVisible();
  const items = receipt.getByTestId("receipt-items").getByRole("listitem");
  await expect(items).toHaveCount(6);
  await expect(items.nth(0)).toContainText("스스로에게 자주 한 말");
  await expect(items.nth(0)).toContainText("일단 해보자");
  await expect(items.nth(1)).toContainText("그래도 잘 버텼다");
  await expect(items.nth(2)).toContainText("혼자 푹 잔다");
  await expect(items.nth(3)).toContainText("내 이야기를 들어주기");
  await expect(items.nth(4)).toContainText("긴 여행");
  await expect(items.nth(5)).toContainText("죄책감 없이 쉬기");
  await expect(receipt.getByText("WORD OF THE YEAR")).toBeVisible();
  await expect(receipt.getByText("성장 + 롤러코스터")).toBeVisible();
  await expect(receipt.getByTestId("stamp")).toBeVisible();
  await expect(receipt.getByText("♪ 2027.01.01 00:00")).toBeVisible();
  await expect(receipt.getByText("다 괜찮아질 거야")).toBeVisible(); // 하늘은 노래를 직접 적었다
  await expect(receipt.getByText("SEE YOU, 2027")).toBeVisible();
  await expect(receipt.getByText("#fake-haneul#")).toHaveCount(0); // 바코드 밑에 결과 번호를 찍지 않는다
  await expect(receipt.getByText("[ TO ME ]")).toHaveCount(0);
  await expect(receipt.getByText("TOTAL")).toHaveCount(0); // 상업적인 말은 쓰지 않는다
  // 영수증 바로 아래 버튼 두 개, 그다음 AI 물어보기
  await expect(page.getByRole("button", { name: "이미지 저장" })).toBeVisible();
  await expect(page.getByRole("button", { name: "공유하기" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "✦ 내 AI에게 더 물어보기" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `${shots}/t13-letter-pc.png`, fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `${shots}/t13-letter-390.png`, fullPage: true });
});

test("남이 볼 때도 같은 영수증, 저장·공유·AI 버튼 대신 [나도 해 보기]", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  const receipt = page.getByRole("article", { name: "하늘의 2026 기록" });
  await expect(receipt.getByTestId("receipt-items").getByRole("listitem")).toHaveCount(6);
  await expect(page.getByRole("button", { name: "이미지 저장" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "✦ 내 AI에게 더 물어보기" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "나도 해 보기" })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t13-other-390.png`, fullPage: true });
});

test("T-05 한마디는 영수증 품목 아래 메모로 붙는다", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  await expect(page.getByTestId("photo-note").filter({ hasText: "제주 한 달 살기!" })).toBeVisible();
});

test("[이미지 저장]: 공유가 안 되는 곳(컴퓨터·앱 안 브라우저)에선 이미지를 창에 띄우고, 영문 이름 PNG로 내려받는다", async ({ page }) => {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  await page.getByRole("button", { name: "이미지 저장" }).click();
  const dialog = page.getByRole("dialog", { name: "이미지 저장" });
  await expect(dialog.getByText("폰에서는 이미지를 길게 눌러 저장해 주세요.")).toBeVisible();
  const img = dialog.getByRole("img", { name: "내 영수증 이미지" });
  await expect(img).toBeVisible();
  expect(await img.getAttribute("src")).toMatch(/^data:image\/png;base64,/);
  const [download] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("link", { name: "이미지 내려받기" }).click()]);
  expect(download.suggestedFilename()).toBe("bye2026-receipt.png");
  await download.saveAs("tests/e2e/__shots__/saved-receipt.png");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/save-image-dialog-390.png` });
});

test("T-14 내가 볼 때는 '💬 이런 이야기를 함께 나눠 봐요' 아래 질문 3개", async ({ page }) => {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  const talk = page.getByRole("region", { name: "💬 이런 이야기를 함께 나눠 봐요" });
  await expect(talk.getByRole("listitem")).toHaveCount(3);
  await expect(talk.getByRole("listitem").first()).toHaveText("그 장면, 무슨 일이 있었어?");
});

test("남이 볼 때는 '💬 하늘에게 물어봐 주세요'", async ({ page }) => {
  await page.goto("/r/fake-haneul"); // 이 폰에 내 결과가 없다 = 남이 보는 화면
  await expect(page.getByRole("region", { name: "💬 하늘에게 물어봐 주세요" })).toBeVisible();
});

test("30일 자동 삭제 안내가 보인다", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  await expect(page.getByText("결과는 만든 날로부터 30일 뒤 자동으로 지워져요")).toBeVisible();
});

test("<별> 같은 닉네임도 글자 그대로 보인다", async ({ page }) => {
  await page.goto("/r/fake-angle");
  await expect(page.getByRole("article", { name: "<별>의 2026 기록" }).getByText("<별>", { exact: true })).toBeVisible();
});

test("결과 화면을 열 때 콘솔 오류·경고가 없다", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  await page.goto("/r/fake-haneul");
  await expect(page.getByText("SEE YOU, 2027")).toBeVisible();
  await page.waitForTimeout(1000);
  expect(problems).toEqual([]);
});
