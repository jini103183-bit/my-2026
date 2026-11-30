import { expect, test } from "@playwright/test";
import { answerAndNext, choice, startLetter } from "./helpers";

const shots = "tests/e2e/__shots__";

test("T-07 3번에서 [이전] → 2번, 고른 답과 한마디가 그대로", async ({ page }) => {
  await startLetter(page);
  await answerAndNext(page);
  await choice(page, "할 수 있어").click();
  await page.getByLabel("한마디 덧붙이기").fill("엄마한테 제일 많이");
  await page.getByRole("button", { name: "다음" }).click();
  await expect(page.getByText("올해의 기록 · 3 / 10")).toBeVisible();
  await page.getByRole("button", { name: "이전" }).click();
  await expect(page.getByRole("heading", { name: "스스로에게 가장 자주 했던 말은?" })).toBeVisible();
  await expect(choice(page, "할 수 있어")).toHaveAttribute("aria-pressed", "true");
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
  await expect(page.getByText("올해의 기록 · 4 / 10")).toBeVisible();
  await page.close();

  const again = await context.newPage();
  await again.goto("/");
  await expect(again.getByText("하던 질문이 있어요.")).toBeVisible();
  await again.setViewportSize({ width: 390, height: 844 });
  await again.screenshot({ path: `${shots}/t09-resume-390.png` });
  await again.getByRole("button", { name: "이어서 쓰기" }).click();
  await expect(again.getByText("올해의 기록 · 4 / 10")).toBeVisible();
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
  await expect(again.getByText("CHAPTER 01")).toBeVisible();
  await again.getByRole("button", { name: "펼치기" }).click();
  await expect(again.getByRole("group").getByRole("button", { pressed: true })).toHaveCount(0);
});

test("T-79 10번에서 [다음] → CHAPTER 02 나를 이해하는 시간 → [펼치기] → '나를 이해하는 시간 · 1 / 5'", async ({ page }) => {
  await startLetter(page);
  for (let i = 0; i < 10; i++) await answerAndNext(page);
  await expect(page.getByText("CHAPTER 02")).toBeVisible();
  await expect(page.getByRole("heading", { name: "나를 이해하는 시간" })).toBeVisible();
  await expect(page.getByText("5 Questions")).toBeVisible();
  await expect(page.getByText("내가 무엇으로 충전되고 무엇에 지치며, 어떤 응원이 필요한 사람인지 알아봅니다.")).toBeVisible();
  await page.screenshot({ path: `${shots}/t79-chapter2-pc.png` });
  await page.getByRole("button", { name: "펼치기" }).click();
  await expect(page.getByText("나를 이해하는 시간 · 1 / 5")).toBeVisible();
  await expect(page.getByRole("heading", { name: "나는 어떤 순간에 에너지를 얻을까?" })).toBeVisible();
});

test("T-80 11번에서 [이전] → 장 넘김 카드 2가 아니라 10번, 고른 답 그대로", async ({ page }) => {
  await startLetter(page);
  for (let i = 0; i < 10; i++) await answerAndNext(page);
  await page.getByRole("button", { name: "펼치기" }).click();
  await page.getByRole("button", { name: "이전" }).click();
  await expect(page.getByText("올해의 기록 · 10 / 10")).toBeVisible();
  await expect(page.getByRole("heading", { name: "2026년을 한 문장으로 끝낸다면?" })).toBeVisible();
  await expect(page.getByRole("group").getByRole("button", { pressed: true })).toHaveCount(1);
});

test("15번 다음은 CHAPTER 03 내년의 약속, 25번은 추천곡 6곡 + 목록에 없는 노래는 한마디 칸에", async ({ page }) => {
  await startLetter(page);
  for (let i = 0; i < 10; i++) await answerAndNext(page);
  await page.getByRole("button", { name: "펼치기" }).click();
  for (let i = 0; i < 5; i++) await answerAndNext(page);
  await expect(page.getByText("CHAPTER 03")).toBeVisible();
  await expect(page.getByRole("heading", { name: "내년의 약속" })).toBeVisible();
  await page.screenshot({ path: `${shots}/chapter3-pc.png` });
  await page.getByRole("button", { name: "펼치기" }).click();
  await expect(page.getByText("내년의 약속 · 1 / 10")).toBeVisible();
  await expect(page.getByRole("heading", { name: "2027년을 위해 챙겨 가고 싶은 것은?" })).toBeVisible();
  for (let i = 0; i < 9; i++) await answerAndNext(page);
  await expect(page.getByText("내년의 약속 · 10 / 10")).toBeVisible();
  await expect(page.getByRole("heading", { name: "1월 1일 0시에 듣고 싶은 노래는?" })).toBeVisible();
  await expect(page.getByRole("group").getByRole("button")).toHaveCount(6);
  await expect(page.getByLabel("한마디 덧붙이기")).toHaveAttribute("placeholder", "목록에 없는 노래를 적어도 좋아요");
  await expect(page.getByRole("button", { name: "다음" })).toHaveCount(0);
  const done = page.getByRole("button", { name: "영수증 뽑기" });
  await expect(done).toBeDisabled();
  await page.getByLabel("한마디 덧붙이기").fill("아이유 - 마음");
  await expect(done).toBeEnabled();
  await page.getByRole("button", { name: "백예린 - Rest", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/q25-song-390.png`, fullPage: true });
});

test("[이 질문은 건너뛸래요]: 고른 답을 비우고 다음 질문으로", async ({ page }) => {
  await startLetter(page, "하늘");
  await choice(page, "성장").click();
  await page.getByRole("button", { name: "이 질문은 건너뛸래요" }).click();
  await expect(page.getByText("올해의 기록 · 2 / 10")).toBeVisible();
  await page.getByRole("button", { name: "이전" }).click();
  await expect(page.getByRole("group").getByRole("button", { pressed: true })).toHaveCount(0);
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
  await expect(page.getByText("올해의 기록 · 2 / 10")).toBeVisible();
  expect(errors).toEqual([]);
  await context.close();
});

test("주소창에 /q를 바로 열면(시작 전) 시작 화면으로 돌려보낸다", async ({ page }) => {
  await page.goto("/q");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByLabel("부를 이름")).toBeVisible();
});
