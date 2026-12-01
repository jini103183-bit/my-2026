import { expect, test } from "@playwright/test";
import { asOwnerOf } from "./helpers";

const shots = "tests/e2e/__shots__";

test("T-13 내가 볼 때: DATE·NAME → [TO ME] 나에게 보내는 말 네 문단 → WORD OF THE YEAR, 고른 답 목록은 없음", async ({ page }) => {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  const letter = page.getByRole("article", { name: "하늘의 2026 기록" });
  await expect(letter).toBeVisible();
  await expect(letter.getByText("하늘에게", { exact: true })).toBeVisible();
  await expect(letter.getByTestId("letter-paragraph")).toHaveCount(4);
  await expect(letter.getByText("성장 + 롤러코스터")).toBeVisible();
  await expect(letter.getByText("FROM. MY 2026")).toBeVisible();
  await expect(letter.getByTestId("stamp")).toBeVisible();
  await expect(letter).toContainText("올해를 성장과 롤러코스터로 기억하는 너는");
  await expect(letter.locator("mark", { hasText: "롤러코스터" })).toBeVisible();
  await expect(letter.getByTestId("receipt-items")).toHaveCount(0);
  // 순서: TO ME가 WORD OF THE YEAR보다 위
  const text = await letter.innerText();
  expect(text.indexOf("[ TO ME ]")).toBeLessThan(text.indexOf("WORD OF THE YEAR"));
  expect(text.indexOf("NAME")).toBeLessThan(text.indexOf("[ TO ME ]"));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `${shots}/t13-letter-pc.png`, fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `${shots}/t13-letter-390.png`, fullPage: true });
});

test("남이 볼 때: 25개 전부가 아니라 핵심 답 6개 → WORD OF THE YEAR, 나에게 보내는 말은 없음", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  const letter = page.getByRole("article", { name: "하늘의 2026 기록" });
  const picks = letter.getByTestId("key-picks").getByRole("listitem");
  await expect(picks).toHaveCount(6);
  await expect(picks.first()).toContainText("올해 다시 떠오르는 장면");
  await expect(picks.first()).toContainText("막차 창밖");
  await expect(picks.nth(3)).toContainText("배려");
  await expect(picks.last()).toContainText("2027년 1월 1일 0시에 듣고 싶은 노래");
  await expect(picks.last()).toContainText("“다 괜찮아질 거야”"); // 고르지 않고 직접 적은 노래
  await expect(letter.getByText("성장 + 롤러코스터")).toBeVisible();
  await expect(letter.getByTestId("letter-paragraph")).toHaveCount(0);
  await expect(letter.getByText("[ TO ME ]")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t13-other-390.png`, fullPage: true });
});

test("T-05 한마디는 핵심 답 아래 메모로 붙는다", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  await expect(page.getByTestId("photo-note").filter({ hasText: "회사 앞에서 받은 문자 한 통" })).toBeVisible();
});

test("내 영수증은 25번 노래로 맺고, [이미지로 저장하기]로 PNG 한 장을 내려받는다", async ({ page }) => {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  const letter = page.getByRole("article", { name: "하늘의 2026 기록" });
  await expect(letter).toContainText("2027년 1월 1일 0시엔 이 노래로 시작하자. ♪ 다 괜찮아질 거야");
  await expect(page.getByRole("button", { name: "공유하기" })).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "이미지로 저장하기" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("한해한장-하늘.png");
  await expect(page.getByText("이미지로 저장했어요")).toBeVisible();
  await download.saveAs("tests/e2e/__shots__/saved-receipt.png");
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
  await asOwnerOf(page, "fake-angle");
  await page.goto("/r/fake-angle");
  await expect(page.getByText("<별>에게", { exact: true })).toBeVisible();
});

test("결과 화면을 열 때 콘솔 오류·경고가 없다", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  await page.goto("/r/fake-haneul");
  await expect(page.getByText("FROM. MY 2026")).toBeVisible();
  await page.waitForTimeout(1000);
  expect(problems).toEqual([]);
});
