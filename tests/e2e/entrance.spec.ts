import { expect, test } from "./fixtures";

// 입장 화면: 처음 들어오면 눈 내리는 전광판. 음악은 저절로 켜지지 않고, 위의 음악 버튼(♪ ON!)으로 켠 채 들어올 수 있다. 같은 창에서는 다시 안 나온다
test.use({ freshEntrance: true });

test("처음 들어오면 전광판이 덮고, 누르면 음악 없이 첫 화면으로 (ON! 말풍선은 계속)", async ({ page }) => {
  await page.goto("/");
  const entrance = page.getByRole("button", { name: "입장하기" });
  await expect(entrance).toBeVisible();
  await expect(entrance).toHaveCSS("background-color", "rgb(20, 29, 51)");
  // 스크롤과 상관없이 보이는 화면 전체를 덮는다
  expect(await entrance.boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize()! });
  // 음악 버튼과 ON! 말풍선은 전광판 위에 먼저 떠 있다
  await expect(page.getByRole("button", { name: "소리를 켜 주세요" })).toBeVisible();
  await expect(page.getByRole("button", { name: "음악 켜기" })).toBeVisible();
  await entrance.click();
  await expect(entrance).toHaveCount(0);
  await expect(page.getByRole("button", { name: "음악 켜기" })).toBeVisible();
  await expect(page.getByRole("button", { name: "소리를 켜 주세요" })).toBeVisible();
  await expect(page.getByLabel("부를 이름")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("부를 이름")).toBeVisible();
  await expect(entrance).toBeHidden();
});

test("전광판에서 음악을 켜고 START를 누르면 음악이 이어진 채 들어간다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "소리를 켜 주세요" }).click({ force: true });
  await expect(page.getByRole("button", { name: "음악 끄기" })).toBeVisible();
  await expect(page.getByRole("button", { name: "소리를 켜 주세요" })).toHaveCount(0);
  await page.getByRole("button", { name: "입장하기" }).click();
  await expect(page.getByLabel("부를 이름")).toBeVisible();
  await expect(page.getByRole("button", { name: "음악 끄기" })).toBeVisible();
});

test("공유 링크로 결과를 바로 열면 입장 화면이 없다", async ({ page }) => {
  await page.goto("/r/fake-haneul");
  await expect(page.getByText("SEE YOU, 2027")).toBeVisible();
  await expect(page.getByRole("button", { name: "입장하기" })).toHaveCount(0);
});

test("전광판 화면을 휴대폰 크기로 찍어 둔다", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto("/");
  await page.waitForTimeout(1700);
  await page.screenshot({ path: "tests/e2e/__shots__/entrance-375.png" });
});
