import { expect, test } from "./fixtures";

// 입장 화면: 처음 들어오면 전광판, 누르면 캐롤과 함께 첫 화면. 같은 창에서는 다시 안 나온다
test.use({ freshEntrance: true });

test("처음 들어오면 전광판이 덮고, 누르면 음악이 켜지며 첫 화면으로", async ({ page }) => {
  await page.goto("/");
  const entrance = page.getByRole("button", { name: "입장하기" });
  await expect(entrance).toBeVisible();
  await expect(entrance).toHaveCSS("background-color", "rgb(20, 29, 51)");
  // 스크롤과 상관없이 보이는 화면 전체를 덮는다
  expect(await entrance.boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize()! });
  await entrance.click();
  await expect(entrance).toHaveCount(0);
  await expect(page.getByRole("button", { name: "음악 끄기" })).toBeVisible();
  await expect(page.getByLabel("부를 이름")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("부를 이름")).toBeVisible();
  await expect(entrance).toBeHidden();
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
