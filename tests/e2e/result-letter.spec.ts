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

test("남이 볼 때: 고른 답 목록 → WORD OF THE YEAR, 나에게 보내는 말은 없음", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  const letter = page.getByRole("article", { name: "하늘의 2026 기록" });
  await expect(letter.getByTestId("receipt-items").first()).toBeVisible();
  await expect(letter.getByText("성장 + 롤러코스터")).toBeVisible();
  await expect(letter.getByTestId("letter-paragraph")).toHaveCount(0);
  await expect(letter.getByText("[ TO ME ]")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t13-other-390.png`, fullPage: true });
});

test("T-05 한마디는 영수증 품목 아래 메모로 붙는다", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  await expect(page.getByTestId("photo-note").filter({ hasText: "제주 한 달 살기!" })).toBeVisible();
  await expect(page.getByTestId("photo-note").filter({ hasText: "회사 앞에서 받은 문자 한 통" })).toBeVisible();
});

test("T-13 영수증 품목: 25개 질문의 답이 장별로 순서대로, 한마디는 따옴표로", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  const items = page.getByTestId("receipt-items").getByRole("listitem");
  await expect(items).toHaveCount(25);
  await expect(items.first()).toContainText("01");
  await expect(items.first()).toContainText("2026년을 한 단어로 표현하면");
  await expect(items.first()).toContainText("성장, 롤러코스터");
  await expect(items.nth(13)).toContainText("나를 지키는 단어"); // CHAPTER 02
  await expect(items.nth(13)).toContainText("배려");
  await expect(items.nth(16)).toContainText("“제주 한 달 살기!”"); // CHAPTER 03 17번
  await expect(items.last()).toContainText("2027년 1월 1일 0시에 듣고 싶은 노래");
  await expect(items.last()).toContainText("“다 괜찮아질 거야”"); // 직접 쓰기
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
