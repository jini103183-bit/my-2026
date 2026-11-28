import { expect, test } from "@playwright/test";

const shots = "tests/e2e/__shots__";

test.beforeEach(async ({ page }) => {
  await page.goto("/q");
  await expect(page.getByRole("heading", { name: "날씨로 말하면?" })).toBeVisible();
});

test("한마디 칸은 선택이고, 받은 사람이 볼 수 있다고 알려 준다", async ({ page }) => {
  const note = page.getByLabel("한마디 덧붙이기");
  await expect(note).toBeVisible();
  await expect(note).toHaveAttribute("placeholder", "결과 링크를 받은 사람이 볼 수 있어요");
  await expect(page.getByText("(선택)")).toBeVisible();
  await expect(page.getByText("0 / 40")).toBeVisible();
});

test("T-05 '제주 한 달 살기!'를 적으면 '10 / 40' (띄어쓰기 포함)", async ({ page }) => {
  await page.getByRole("button", { name: "첫눈", exact: true }).click();
  await page.getByLabel("한마디 덧붙이기").fill("제주 한 달 살기!");
  await expect(page.getByText("10 / 40")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t05-note-390.png`, fullPage: true });
});

test("T-06 한마디를 비워도 [다음]으로 넘어가고, 다음 질문의 한마디 칸은 비어 있다", async ({ page }) => {
  await page.getByRole("button", { name: "첫눈", exact: true }).click();
  await page.getByRole("button", { name: "다음" }).click();
  await expect(page.getByRole("heading", { name: "가장 많이 한 말은?" })).toBeVisible();
  await expect(page.getByLabel("한마디 덧붙이기")).toHaveValue("");
});

test("한마디는 질문마다 따로 적힌다", async ({ page }) => {
  await page.getByRole("button", { name: "첫눈", exact: true }).click();
  await page.getByLabel("한마디 덧붙이기").fill("첫눈 온 날 퇴근길");
  await page.getByRole("button", { name: "다음" }).click();
  await expect(page.getByLabel("한마디 덧붙이기")).toHaveValue("");
});

test("T-37 41자를 적으면 40자까지만 남고 '한 줄(40자)까지 적을 수 있어요'", async ({ page }) => {
  const note = page.getByLabel("한마디 덧붙이기");
  await note.fill("가".repeat(41));
  await expect(note).toHaveValue("가".repeat(40));
  await expect(page.getByText("한 줄(40자)까지 적을 수 있어요")).toBeVisible();
  await page.screenshot({ path: `${shots}/t37-note-too-long-pc.png` });
});

test("한글 41자를 한 글자씩 입력해도 40자까지만 남고 깨진 글자가 없다", async ({ page }) => {
  const note = page.getByLabel("한마디 덧붙이기");
  await note.click();
  const text = "가나다라마바사아자차".repeat(4) + "카";
  for (const ch of text) await page.keyboard.insertText(ch);
  await expect(note).toHaveValue(text.slice(0, 40));
});

test("한글 조합 중에는 자르지 않고, 조합이 끝나면 40자로 자른다", async ({ page }) => {
  const note = page.getByLabel("한마디 덧붙이기");
  await note.fill("가".repeat(40));
  await note.dispatchEvent("compositionstart", { data: "" });
  await page.keyboard.insertText("ㅋ");
  await expect(note).toHaveValue("가".repeat(40) + "ㅋ");
  await note.dispatchEvent("compositionend", { data: "카" });
  await expect(note).toHaveValue("가".repeat(40));
  await expect(page.getByText("한 줄(40자)까지 적을 수 있어요")).toBeVisible();
});
