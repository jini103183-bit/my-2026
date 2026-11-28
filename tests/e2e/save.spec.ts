import { expect, test } from "@playwright/test";
import { answerAll } from "./helpers";

const shots = "tests/e2e/__shots__";

test("T-11·T-51 20번까지 답하고 [편지 완성하기] → 저장 중 안내 → 내 편지 화면", async ({ page }) => {
  await answerAll(page, "하늘");
  // 저장 응답을 잠깐 늦춰 "마무리하고 있어요" 상태를 확인한다
  await page.route("**/api/results", async (route) => {
    await new Promise((r) => setTimeout(r, 800));
    await route.continue();
  });
  const done = page.getByRole("button", { name: "편지 완성하기" });
  await expect(done).toBeEnabled();
  await done.click();
  await expect(page.getByRole("button", { name: "편지를 마무리하고 있어요…" })).toBeDisabled();

  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  await expect(page.getByRole("article", { name: "하늘에게 온 편지" })).toBeVisible();
  await expect(page.getByText("From. 나의 2026")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${shots}/t11-saved-390.png` });
});

test("T-12 저장한 뒤 시작 화면에 [내 편지 보기]가 생기고, 누르면 내 편지로", async ({ page }) => {
  await answerAll(page, "하늘");
  await page.getByRole("button", { name: "편지 완성하기" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
  const mine = page.url();

  await page.goto("/");
  await expect(page.getByText("하던 질문이 있어요.")).toHaveCount(0); // 저장하면 쓰던 답은 지운다
  await page.getByRole("button", { name: "내 편지 보기" }).click();
  await expect(page).toHaveURL(mine);
});

test("저장 전에는 시작 화면에 [내 편지 보기]가 없다", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("부를 이름")).toBeVisible();
  await expect(page.getByRole("button", { name: "내 편지 보기" })).toHaveCount(0);
});

test("T-38 인터넷이 끊기면 안내, 답은 그대로, 다시 연결하고 [다시 시도] → 저장", async ({ page, context }) => {
  await answerAll(page, "하늘");
  await context.setOffline(true);
  await page.getByRole("button", { name: "편지 완성하기" }).click();
  await expect(page.getByText("저장하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.")).toBeVisible();
  await expect(page.getByText("내년 · 10 / 10")).toBeVisible();
  await expect(page.getByRole("group").getByRole("button", { pressed: true })).toHaveCount(1);
  await page.screenshot({ path: `${shots}/t38-offline-pc.png` });

  await context.setOffline(false);
  await page.getByRole("button", { name: "다시 시도" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}$/);
});

test("T-39 [편지 완성하기]를 빠르게 두 번 눌러도 저장 요청은 한 번", async ({ page }) => {
  await answerAll(page, "하늘");
  let posts = 0;
  page.on("request", (r) => {
    if (r.url().endsWith("/api/results") && r.method() === "POST") posts++;
  });
  await page.route("**/api/results", async (route) => {
    await new Promise((r) => setTimeout(r, 500));
    await route.continue();
  });
  await page.getByRole("button", { name: "편지 완성하기" }).dblclick();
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
  await page.getByRole("button", { name: "편지 완성하기" }).click();
  await expect(page).toHaveURL(/\/r\/[a-z0-9]{12}/);
  await expect(page.getByRole("article", { name: "하늘에게 온 편지" })).toBeVisible();
  await expect(page.getByText("이 브라우저에서는 내 결과를 기억하지 못해요. 링크를 꼭 저장해 두세요.")).toBeVisible();
  await context.close();
});

test("없는 결과 번호 주소는 찾을 수 없음 화면 (한국어 안내는 13단계 T-40)", async ({ page }) => {
  // 결과 화면은 불러오는 동안 자리(loading)를 먼저 보내므로 상태 코드는 200이고, 화면이 '찾을 수 없음'으로 바뀐다
  await page.goto("/r/zzzzzzzzzzzz");
  await expect(page.getByText("This page could not be found.")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(0);
});
