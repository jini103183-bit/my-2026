import { expect, test } from "@playwright/test";
import { asOwnerOf } from "./helpers";

const shots = "tests/e2e/__shots__";

// 9단계: 가짜 데이터 확인용 주소 ?compare= (16단계에서 실제 비교 목록으로 바뀐다)

test("T-25 '하늘 & 별' 상자: 둘 다 고른 것은 질문 이름과 함께, 서로 다른 것은 최대 3개", async ({ page }) => {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul?compare=fake-byeol");
  const box = page.getByRole("region", { name: "하늘 & 별" });
  await expect(box).toBeVisible();

  const same = box.getByRole("list", { name: "🤝 둘 다 고른 것" });
  await expect(same.getByRole("listitem")).toHaveCount(5);
  await expect(same.getByRole("listitem").first()).toContainText("2026년을 한 단어로 표현하면");
  await expect(same.getByRole("listitem").first()).toContainText("성장");

  const diff = box.getByRole("list", { name: "↔ 서로 다른 것" });
  await expect(diff.getByRole("listitem")).toHaveCount(3);
  await expect(diff.getByRole("listitem").first()).toContainText("올해 스스로에게 가장 자주 했던 말");
  await expect(diff.getByRole("listitem").first()).toContainText("하늘: 일단 해보자");
  await expect(diff.getByRole("listitem").first()).toContainText("별: 할 수 있어");
  await expect(diff.getByRole("listitem").nth(1)).toContainText("별: 단톡방, 낮잠");

  await page.setViewportSize({ width: 390, height: 844 });
  await box.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `${shots}/t25-compare-390.png`, fullPage: true });
});

test("T-26 비교한 사람이 없으면 비교 상자 대신 안내가 보인다", async ({ page }) => {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  await expect(page.getByText("링크를 보내서 같이 해보면 여기에 비교가 생겨요")).toBeVisible();
  await expect(page.getByRole("region", { name: /&/ })).toHaveCount(0);
});

test("T-46 겹치는 답이 하나도 없으면 안내 문장과 서로 다른 것만", async ({ page }) => {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul?compare=fake-dal");
  const box = page.getByRole("region", { name: "하늘 & 달" });
  await expect(box.getByText("이번엔 겹치는 답이 없었어요. 서로 다른 한 해를 보냈네요.")).toBeVisible();
  await expect(box.getByRole("list", { name: "🤝 둘 다 고른 것" })).toHaveCount(0);
  await expect(box.getByRole("list", { name: "↔ 서로 다른 것" }).getByRole("listitem")).toHaveCount(3);
  await page.screenshot({ path: `${shots}/t46-compare-none-pc.png`, fullPage: true });
});

test("없는 비교 상대 주소면 비교 없이 안내만", async ({ page }) => {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul?compare=nobody");
  await expect(page.getByText("링크를 보내서 같이 해보면 여기에 비교가 생겨요")).toBeVisible();
});
