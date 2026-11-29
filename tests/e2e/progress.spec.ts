import { expect, test } from "@playwright/test";
import { answerAndNext, choice, startLetter } from "./helpers";

const shots = "tests/e2e/__shots__";

test("T-07 3번에서 [이전] → 2번, 고른 답과 한마디가 그대로", async ({ page }) => {
  await startLetter(page);
  await answerAndNext(page);
  await choice(page, "고마워").click();
  await page.getByLabel("한마디 덧붙이기").fill("엄마한테 제일 많이");
  await page.getByRole("button", { name: "다음" }).click();
  await expect(page.getByText("올해 · 3 / 10")).toBeVisible();
  await page.getByRole("button", { name: "이전" }).click();
  await expect(page.getByRole("heading", { name: "가장 많이 한 말은?" })).toBeVisible();
  await expect(choice(page, "고마워")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("한마디 덧붙이기")).toHaveValue("엄마한테 제일 많이");
});

test("T-08 1번 질문에서는 [이전]이 보이지 않는다", async ({ page }) => {
  await startLetter(page);
  await expect(page.getByRole("button", { name: "이전" })).toHaveCount(0);
});

test("진행 막대는 25칸 기준으로 지나온 질문 수를 보여준다", async ({ page }) => {
  await startLetter(page);
  const bar = page.getByRole("progressbar");
  await expect(bar).toHaveAttribute("aria-valuemax", "25");
  await expect(bar).toHaveAttribute("aria-valuenow", "1");
  await answerAndNext(page);
  await expect(bar).toHaveAttribute("aria-valuenow", "2");
});

test("T-09 4번까지 가서 창을 닫고 다시 열면 [이어서 쓰기]로 4번부터", async ({ page, context }) => {
  await startLetter(page, "하늘");
  await answerAndNext(page);
  await answerAndNext(page);
  await answerAndNext(page);
  await expect(page.getByText("올해 · 4 / 10")).toBeVisible();
  await page.close();

  const again = await context.newPage();
  await again.goto("/");
  await expect(again.getByText("하던 질문이 있어요.")).toBeVisible();
  await again.setViewportSize({ width: 390, height: 844 });
  await again.screenshot({ path: `${shots}/t09-resume-390.png` });
  await again.getByRole("button", { name: "이어서 쓰기" }).click();
  await expect(again.getByText("올해 · 4 / 10")).toBeVisible();
  await again.getByRole("button", { name: "이전" }).click();
  await expect(again.getByRole("group").getByRole("button", { pressed: true })).toHaveCount(1);
});

test("T-10 [처음부터 쓰기]를 누르면 장 넘김 카드 1부터, 고른 답이 모두 비어 있다", async ({ page, context }) => {
  await startLetter(page, "하늘");
  await answerAndNext(page);
  await page.close();

  const again = await context.newPage();
  await again.goto("/");
  await again.getByRole("button", { name: "처음부터 쓰기" }).click();
  await expect(again.getByText("하던 질문이 있어요.")).toHaveCount(0);
  await again.getByLabel("부를 이름").fill("하늘");
  await again.getByRole("button", { name: "시작하기" }).click();
  await expect(again.getByText("첫 번째 장")).toBeVisible();
  await again.getByRole("button", { name: "펼치기" }).click();
  await expect(again.getByRole("group").getByRole("button", { pressed: true })).toHaveCount(0);
});

test("T-79 10번에서 [다음] → 장 넘김 카드 2 → [펼치기] → '내년 · 1 / 10'", async ({ page }) => {
  await startLetter(page);
  for (let i = 0; i < 10; i++) await answerAndNext(page);
  await expect(page.getByText("두 번째 장")).toBeVisible();
  await expect(page.getByRole("heading", { name: "내년의 나" })).toBeVisible();
  await expect(page.getByText("다가올 한 해를 그려 봐요")).toBeVisible();
  await page.screenshot({ path: `${shots}/t79-chapter2-pc.png` });
  await page.getByRole("button", { name: "펼치기" }).click();
  await expect(page.getByText("내년 · 1 / 10")).toBeVisible();
  await expect(page.getByRole("heading", { name: "가방에 꼭 넣고 싶은 것은?" })).toBeVisible();
});

test("T-80 11번에서 [이전] → 장 넘김 카드 2가 아니라 10번, 고른 답 그대로", async ({ page }) => {
  await startLetter(page);
  for (let i = 0; i < 10; i++) await answerAndNext(page);
  await page.getByRole("button", { name: "펼치기" }).click();
  await page.getByRole("button", { name: "이전" }).click();
  await expect(page.getByText("올해 · 10 / 10")).toBeVisible();
  await expect(page.getByRole("heading", { name: "2026년을 한 문장으로 끝낸다면?" })).toBeVisible();
  await expect(page.getByRole("group").getByRole("button", { pressed: true })).toHaveCount(1);
});

test("20번 다음은 장 넘김 카드 3 '나라는 사람', 25번에서는 [다음] 대신 [영수증 뽑기]", async ({ page }) => {
  await startLetter(page);
  for (let i = 0; i < 10; i++) await answerAndNext(page);
  await page.getByRole("button", { name: "펼치기" }).click();
  for (let i = 0; i < 10; i++) await answerAndNext(page);
  await expect(page.getByText("세 번째 장")).toBeVisible();
  await expect(page.getByRole("heading", { name: "나라는 사람" })).toBeVisible();
  await page.screenshot({ path: `${shots}/chapter3-pc.png` });
  await page.getByRole("button", { name: "펼치기" }).click();
  await expect(page.getByText("나라는 사람 · 1 / 5")).toBeVisible();
  await expect(page.getByRole("heading", { name: "나를 채우는 에너지는?" })).toBeVisible();
  for (let i = 0; i < 4; i++) await answerAndNext(page);
  await expect(page.getByText("나라는 사람 · 5 / 5")).toBeVisible();
  await expect(page.getByRole("button", { name: "다음" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "영수증 뽑기" })).toBeVisible();
});

test("T-42 브라우저 저장이 막혀도 화면이 멈추지 않고 질문을 이어 간다", async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    const fail = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    Storage.prototype.setItem = fail;
    Storage.prototype.getItem = fail;
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await startLetter(page);
  await answerAndNext(page);
  await expect(page.getByText("올해 · 2 / 10")).toBeVisible();
  expect(errors).toEqual([]);
  await context.close();
});

test("주소창에 /q를 바로 열면(시작 전) 시작 화면으로 돌려보낸다", async ({ page }) => {
  await page.goto("/q");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByLabel("부를 이름")).toBeVisible();
});
