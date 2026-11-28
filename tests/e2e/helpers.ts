import { expect, type Page } from "@playwright/test";

/** 시작 화면에서 닉네임을 적고 장 넘김 카드 1을 펼쳐 1번 질문까지 간다 */
export async function startLetter(page: Page, nickname = "별") {
  await page.goto("/");
  await page.getByLabel("부를 이름").fill(nickname);
  await page.getByRole("button", { name: "편지 쓰기 시작" }).click();
  await expect(page.getByText("첫 번째 장")).toBeVisible();
  await page.getByRole("button", { name: "펼치기" }).click();
  await expect(page.getByRole("heading", { name: "날씨로 말하면?" })).toBeVisible();
}

/** 지금 질문의 첫 번째 선택지를 고르고 [다음]을 누른다 */
export async function answerAndNext(page: Page) {
  await page.getByRole("group").getByRole("button").first().click();
  await page.getByRole("button", { name: "다음" }).click();
}

export const choice = (page: Page, label: string) => page.getByRole("button", { name: label, exact: true });

/** 시작부터 20번까지 모두 답하고, 20번에서 [편지 완성하기]를 누르기 직전에서 멈춘다 */
export async function answerAll(page: Page, nickname = "별") {
  await startLetter(page, nickname);
  for (let i = 0; i < 10; i++) await answerAndNext(page);
  await page.getByRole("button", { name: "펼치기" }).click();
  for (let i = 0; i < 9; i++) await answerAndNext(page);
  await expect(page.getByText("내년 · 10 / 10")).toBeVisible();
  await page.getByRole("group").getByRole("button").first().click();
}

/** 이 브라우저(폰)를 그 결과의 주인으로 만든다: 이 폰에 내 결과로 기억시킨다 (F-02) */
export async function asOwnerOf(page: Page, shareCode: string, ownerToken = "test-token") {
  await page.addInitScript(
    ([code, token]) => localStorage.setItem("my2026.mine", JSON.stringify({ shareCode: code, ownerToken: token })),
    [shareCode, ownerToken],
  );
}
