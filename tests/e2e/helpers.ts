import { expect, type Browser, type Page } from "./fixtures";

/** 시작 화면에서 닉네임을 적고 장 넘김 카드 1을 펼쳐 1번 질문까지 간다 */
export async function startLetter(page: Page, nickname = "별") {
  await page.goto("/");
  // 저장소가 막힌 폰에서는 입장 화면을 건너뛸 수 없어서 직접 누른다
  const entrance = page.getByRole("button", { name: "입장하기" });
  if (await entrance.isVisible()) await entrance.click();
  await page.getByLabel("부를 이름").fill(nickname);
  await page.getByRole("button", { name: "시작하기" }).click();
  await expect(page.getByText("CHAPTER 01")).toBeVisible();
  await page.getByRole("button", { name: "펼치기" }).click();
  await expect(page.getByRole("heading", { name: "2026년을 한 단어로 표현한다면?" })).toBeVisible();
}

/** 지금 질문의 n번째 선택지(기본 첫 번째)를 고르고 [다음]을 누른다 */
export async function answerAndNext(page: Page, pick = 0) {
  await page.getByRole("group").getByRole("button").nth(pick).click();
  await page.getByRole("button", { name: "다음" }).click();
}

export const choice = (page: Page, label: string) => page.getByRole("button", { name: label, exact: true });

/** 시작부터 25번까지 모두 답하고, 25번(노래)을 고른 뒤 [영수증 뽑기]를 누르기 직전에서 멈춘다 */
export async function answerAll(page: Page, nickname = "별", pick = 0) {
  await startLetter(page, nickname);
  for (let i = 0; i < 10; i++) await answerAndNext(page, pick); // CHAPTER 01 올해의 기록
  await page.getByRole("button", { name: "펼치기" }).click();
  for (let i = 0; i < 5; i++) await answerAndNext(page, pick); // CHAPTER 02 나를 이해하는 시간
  await page.getByRole("button", { name: "펼치기" }).click();
  for (let i = 0; i < 9; i++) await answerAndNext(page, pick); // CHAPTER 03 내년의 약속 16~24
  await expect(page.getByText("내년의 약속 · 10 / 10")).toBeVisible();
  await page.getByRole("group").getByRole("button").nth(pick).click();
}

/** 새 폰(브라우저)에서 편지를 끝까지 써서 저장한다. 그 폰과 기록 주소를 돌려준다. */
export async function writeLetter(browser: Browser, nickname: string, pick = 0, invitedFrom?: string) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  if (invitedFrom) {
    await page.goto(invitedFrom);
    await page.getByRole("button", { name: "나도 해 보기" }).click();
    await expect(page.getByText(/보낸 질문이에요/)).toBeVisible();
  }
  await answerAll(page, nickname, pick);
  await page.getByRole("button", { name: "영수증 뽑기" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  const url = page.url();
  await page.close();
  return { ctx, url };
}

/** 이 브라우저(폰)를 그 결과의 주인으로 만든다: 이 폰에 내 결과로 기억시킨다 (F-02) */
export async function asOwnerOf(page: Page, shareCode: string, ownerToken = "test-token") {
  await page.addInitScript(
    ([code, token]) => localStorage.setItem("my2026.mine", JSON.stringify({ shareCode: code, ownerToken: token })),
    [shareCode, ownerToken],
  );
}
