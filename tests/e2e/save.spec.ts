import { expect, test } from "./fixtures";
import { answerAll, answerAndNext, startLetter } from "./helpers";

const shots = "tests/e2e/__shots__";

test("T-11·T-51 20번까지 답하고 [영수증 뽑기] → 저장 중 안내 → 내 편지 화면", async ({ page }) => {
  await answerAll(page, "하늘");
  // 저장 응답을 잠깐 늦춰 "마무리하고 있어요" 상태를 확인한다
  await page.route("**/api/results", async (route) => {
    await new Promise((r) => setTimeout(r, 800));
    await route.continue();
  });
  const done = page.getByRole("button", { name: "영수증 뽑기" });
  await expect(done).toBeEnabled();
  await done.click();
  await expect(page.getByRole("button", { name: "영수증을 뽑고 있어요…" })).toBeDisabled();
  // 저장하는 동안 눈 내리는 프린터 화면이 덮고, 결과가 나오면 사라진다
  await expect(page.getByTestId("printing")).toBeVisible();

  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  await expect(page.getByRole("article", { name: "하늘의 2026 기록" })).toBeVisible();
  await expect(page.getByText("SEE YOU, 2027")).toBeVisible();
  await expect(page.getByTestId("printing")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t11-saved-390.png` });
});

test("저장한 뒤 새로고침 없이 다시 시작해도 프린터 화면이 남아 있지 않다", async ({ page }) => {
  test.setTimeout(60_000);
  await answerAll(page, "하늘");
  await page.getByRole("button", { name: "영수증 뽑기" }).click();
  // 프린터 화면은 스크롤 위치와 상관없이 보이는 화면 전체를 덮는다
  const box = await page.getByTestId("printing").boundingBox();
  expect(box).toEqual({ x: 0, y: 0, ...page.viewportSize()! });
  await expect(page.getByText("SEE YOU, 2027")).toBeVisible();
  await page.goBack(); // 쓰던 답이 없으니 시작 화면으로 돌아간다
  await expect(page).toHaveURL(/\/$/);
  await page.getByLabel("부를 이름").fill("별");
  await page.getByRole("button", { name: "시작하기" }).click();
  await page.getByRole("button", { name: "펼치기" }).click();
  await expect(page.getByTestId("printing")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "2026년을 한 단어로 표현한다면?" })).toBeVisible();
});

test("T-12 저장한 뒤 시작 화면에 [내 기록 보기]가 생기고, 누르면 내 편지로", async ({ page }) => {
  await answerAll(page, "하늘");
  await page.getByRole("button", { name: "영수증 뽑기" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  const mine = page.url();

  await page.goto("/");
  await expect(page.getByText("하던 질문이 있어요.")).toHaveCount(0); // 저장하면 쓰던 답은 지운다
  await page.getByRole("button", { name: "내 기록 보기" }).click();
  await expect(page).toHaveURL(mine);
});

test("저장 전에는 시작 화면에 [내 기록 보기]가 없다", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("부를 이름")).toBeVisible();
  await expect(page.getByRole("button", { name: "내 기록 보기" })).toHaveCount(0);
});

test("T-38 인터넷이 끊기면 안내, 답은 그대로, 다시 연결하고 [다시 시도] → 저장", async ({ page, context }) => {
  await answerAll(page, "하늘");
  await context.setOffline(true);
  await page.getByRole("button", { name: "영수증 뽑기" }).click();
  await expect(page.getByText("저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.")).toBeVisible();
  await expect(page.getByText("내년의 약속 · 10 / 10")).toBeVisible();
  await expect(page.getByRole("group").getByRole("button", { pressed: true })).toHaveCount(1); // 25번에 고른 노래 그대로
  await page.screenshot({ path: `${shots}/t38-offline-pc.png` });

  await context.setOffline(false);
  await page.getByRole("button", { name: "다시 시도" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
});

test("T-39 [영수증 뽑기]를 빠르게 두 번 눌러도 저장 요청은 한 번", async ({ page }) => {
  await answerAll(page, "하늘");
  let posts = 0;
  page.on("request", (r) => {
    if (r.url().endsWith("/api/results") && r.method() === "POST") posts++;
  });
  await page.route("**/api/results", async (route) => {
    await new Promise((r) => setTimeout(r, 500));
    await route.continue();
  });
  await page.getByRole("button", { name: "영수증 뽑기" }).dblclick();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  expect(posts).toBe(1);
});

test("T-42 브라우저 저장이 막혀도 편지는 만들어지고, 기억하지 못한다는 안내가 보인다", async ({ browser }) => {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    const fail = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    Storage.prototype.setItem = fail;
    Storage.prototype.getItem = fail;
  });
  const page = await context.newPage();
  await answerAll(page, "하늘");
  await page.getByRole("button", { name: "영수증 뽑기" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}/);
  await expect(page.getByRole("article", { name: "하늘의 2026 기록" })).toBeVisible();
  await expect(page.getByText("이 브라우저에서는 내 결과를 기억하지 못해요. 링크를 꼭 저장해 두세요.")).toBeVisible();
  await context.close();
});

// 없는 결과 주소의 안내는 result-view.spec.ts의 T-40에서 확인한다.

test("1번은 한마디만, 15번·25번은 건너뛰어도 저장되고, 영수증에 그 말과 PASS가 나온다 (상대 화면 핵심 답)", async ({ page }) => {
  await startLetter(page, "하늘");
  await page.getByLabel("한마디 덧붙이기").fill("말로 다 못 해");
  await page.getByRole("button", { name: "다음" }).click();
  for (let i = 0; i < 9; i++) await answerAndNext(page);
  await page.getByRole("button", { name: "펼치기" }).click();
  for (let i = 0; i < 4; i++) await answerAndNext(page);
  // 15번은 건너뛰기 → 영수증에 PASS
  await page.getByRole("button", { name: "이 질문은 건너뛸래요" }).click();
  await page.getByRole("button", { name: "펼치기" }).click();
  for (let i = 0; i < 9; i++) await answerAndNext(page);
  // 25번(직접 쓰기)도 건너뛰면 바로 영수증을 뽑는다
  await page.getByRole("button", { name: "이 질문은 건너뛸래요" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  const receipt = page.getByRole("article", { name: "하늘의 2026 기록" });
  await expect(receipt.getByText("“말로 다 못 해”")).toBeVisible();
  const other = await page.context().browser()!.newPage();
  await other.goto(page.url());
  await expect(other.getByRole("article", { name: "하늘의 2026 기록" }).getByText("PASS")).toHaveCount(1); // 영수증 품목 중 15번(내게 필요한 응원)
  await other.close();
});
