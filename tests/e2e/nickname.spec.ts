import { expect, test } from "@playwright/test";

const shots = "tests/e2e/__shots__";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("T-01 닉네임 입력 → [시작하기] → 장 넘김 카드 1 → [펼치기] → '올해의 기록 · 1 / 10'", async ({ page }) => {
  await page.getByLabel("부를 이름").fill("별");
  const start = page.getByRole("button", { name: "시작하기" });
  await expect(start).toBeEnabled();
  await start.click();
  await expect(page).toHaveURL(/\/q$/);
  await expect(page.getByText("CHAPTER 01")).toBeVisible();
  await expect(page.getByRole("heading", { name: "올해의 기록" })).toBeVisible();
  await expect(page.getByText("10 Questions")).toBeVisible();
  await expect(page.getByText("내가 보낸 한 해의 장면, 감정, 경험을 돌아봅니다.")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t01-chapter1-390.png` });
  await page.getByRole("button", { name: "펼치기" }).click();
  await expect(page.getByText("올해의 기록 · 1 / 10")).toBeVisible();
  await expect(page.getByRole("heading", { name: "2026년을 한 단어로 표현한다면?" })).toBeVisible();
});

test("T-31 닉네임이 비어 있으면 [시작하기]이 눌리지 않는다", async ({ page }) => {
  await expect(page.getByLabel("부를 이름")).toHaveValue("");
  await expect(page.getByRole("button", { name: "시작하기" })).toBeDisabled();
});

test("T-32 공백만 적으면 눌리지 않고 '부를 이름을 적어 주세요'가 보인다", async ({ page }) => {
  await page.getByLabel("부를 이름").fill("   ");
  await expect(page.getByRole("button", { name: "시작하기" })).toBeDisabled();
  await expect(page.getByText("부를 이름을 적어 주세요")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t32-empty-390.png` });
});

test("T-33 11자를 적으면 10자까지만 남고 '10자까지 적을 수 있어요'가 보인다", async ({ page }) => {
  const nick = page.getByLabel("부를 이름");
  await nick.fill("가나다라마바사아자차카");
  await expect(nick).toHaveValue("가나다라마바사아자차");
  await expect(page.getByText("10자까지 적을 수 있어요")).toBeVisible();
  await page.screenshot({ path: `${shots}/t33-too-long.png` });
});

test("한글 11자를 한 글자씩 입력해도 10자까지만 남고 깨진 글자가 없다", async ({ page }) => {
  const nick = page.getByLabel("부를 이름");
  await nick.click();
  for (const ch of "가나다라마바사아자차카") await page.keyboard.insertText(ch);
  await expect(nick).toHaveValue("가나다라마바사아자차");
});

test("한글 조합 중에는 자르지 않고, 조합이 끝나면 10자로 자른다", async ({ page }) => {
  const nick = page.getByLabel("부를 이름");
  await nick.fill("가나다라마바사아자차");
  await nick.dispatchEvent("compositionstart", { data: "" });
  await page.keyboard.insertText("ㅋ");
  await expect(nick).toHaveValue("가나다라마바사아자차ㅋ");
  await nick.dispatchEvent("compositionend", { data: "카" });
  await expect(nick).toHaveValue("가나다라마바사아자차");
  await expect(page.getByText("10자까지 적을 수 있어요")).toBeVisible();
});

test("<별>처럼 꺾쇠가 있는 닉네임도 그대로 받아서 시작할 수 있다", async ({ page }) => {
  await page.getByLabel("부를 이름").fill("<별>");
  await expect(page.getByLabel("부를 이름")).toHaveValue("<별>");
  await page.getByRole("button", { name: "시작하기" }).click();
  await expect(page).toHaveURL(/\/q$/);
});
