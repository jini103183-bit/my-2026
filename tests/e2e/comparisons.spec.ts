import { expect, test } from "@playwright/test";
import { writeLetter } from "./helpers";

const shots = "tests/e2e/__shots__";

// 세 사람이 각각 편지를 끝까지 쓰는 긴 흐름
test.describe.configure({ timeout: 240_000 });

test("T-21·T-23·T-24 내 편지(③-가)에 짝인 사람마다 비교 상자", async ({ browser }) => {
  const haneul = await writeLetter(browser, "하늘", 0);
  // 별은 하늘의 링크에서 [나도 답장 쓰기]로 (초대로 짝), 모두 두 번째 선택지 → 하늘과 하나도 안 겹침
  const byeol = await writeLetter(browser, "별", 1, haneul.url);

  // T-21 별이 저장하면 바로 내 편지에 "별 & 하늘"
  const bp = await byeol.ctx.newPage();
  await bp.goto(byeol.url);
  const bBox = bp.getByRole("region", { name: "별 & 하늘" });
  await expect(bBox).toBeVisible();
  await expect(bBox.getByText("이번엔 겹치는 답이 없었어요. 서로 다른 한 해를 보냈네요.")).toBeVisible();
  await expect(bp.getByText("링크를 보내서 같이 해보면 여기에 비교가 생겨요")).toHaveCount(0);

  // T-23 하늘이 자기 편지를 열어도 "하늘 & 별"
  const hp = await haneul.ctx.newPage();
  await hp.goto(haneul.url);
  await expect(hp.getByRole("region", { name: "하늘 & 별" })).toBeVisible();

  // T-24 달이 하늘의 링크를 자기 폰에서 열어 짝이 생기면, 하늘의 편지에 상자 2개
  const dal = await writeLetter(browser, "달", 0);
  const dp = await dal.ctx.newPage();
  await dp.goto(haneul.url);
  await expect(dp.getByRole("region", { name: "달 & 하늘" })).toBeVisible();
  await hp.reload();
  await expect(hp.getByRole("region", { name: "하늘 & 별" })).toBeVisible();
  await expect(hp.getByRole("region", { name: "하늘 & 달" })).toBeVisible();
  await hp.setViewportSize({ width: 390, height: 844 });
  await hp.getByRole("region", { name: "하늘 & 달" }).scrollIntoViewIfNeeded();
  await hp.screenshot({ path: `${shots}/t24-two-boxes-390.png` });

  await Promise.all([haneul.ctx.close(), byeol.ctx.close(), dal.ctx.close()]);
});
