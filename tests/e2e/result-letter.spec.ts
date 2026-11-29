import { expect, test } from "@playwright/test";
import { asOwnerOf } from "./helpers";

const shots = "tests/e2e/__shots__";

test("T-13 코멘트 편지: 우표, '하늘에게', 세 문단, 'From. 나의 2026'", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  const letter = page.getByRole("article", { name: "하늘에게 온 편지" });
  await expect(letter).toBeVisible();
  await expect(letter.getByText("하늘에게", { exact: true })).toBeVisible();
  await expect(letter.getByTestId("letter-paragraph")).toHaveCount(3);
  await expect(letter.getByText("From. 나의 2026")).toBeVisible();
  await expect(letter.getByTestId("stamp")).toBeVisible();
  await expect(letter).toContainText("올해를 성장과 롤러코스터로 기억하는 너는");
  await expect(letter).toContainText("일단 해 본 덕분에 올해의 이야기가 많아졌어.");
  await expect(letter.locator("mark", { hasText: "롤러코스터" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `${shots}/t13-letter-pc.png`, fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `${shots}/t13-letter-390.png`, fullPage: true });
});

test("T-05 한마디는 편지에 사진 메모로 붙는다", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  await expect(page.getByTestId("photo-note").filter({ hasText: "제주 한 달 살기!" })).toBeVisible();
  await expect(page.getByTestId("photo-note").filter({ hasText: "회사 앞에서 받은 문자 한 통" })).toBeVisible();
});

test("T-13 '답 모두 보기'를 펼치면 20개 질문의 답이 순서대로, 한마디는 따옴표로", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  const all = page.getByTestId("all-answers");
  await expect(all.locator("li").first()).not.toBeVisible();
  await page.getByText("답 모두 보기").click();
  await expect(all.getByRole("listitem")).toHaveCount(20);
  await expect(all.getByRole("listitem").first()).toContainText("올해를 한 단어로 말하면");
  await expect(all.getByRole("listitem").first()).toContainText("성장, 롤러코스터");
  await expect(all.getByRole("listitem").nth(11)).toContainText("“제주 한 달 살기!”");
  await expect(all.getByRole("listitem").last()).toContainText("내년에도 함께할 사람에게 하고 싶은 말");
});

test("T-14 내가 볼 때는 '💬 이런 질문을 받을 수 있어요' 아래 질문 3개", async ({ page }) => {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  const talk = page.getByRole("region", { name: "💬 이런 질문을 받을 수 있어요" });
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
  await expect(page.getByText("<별>에게", { exact: true })).toBeVisible();
});

test("결과 화면을 열 때 콘솔 오류·경고가 없다", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") problems.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  await page.goto("/r/fake-haneul");
  await expect(page.getByText("From. 나의 2026")).toBeVisible();
  await page.waitForTimeout(1000);
  expect(problems).toEqual([]);
});
