import { expect, test, type Page } from "./fixtures";
import { startLetter } from "./helpers";

// 배경 음악: 저절로 켜지지 않고 음악 버튼으로 켠다. 순서대로 반복, 결과 화면에서는 결과 곡
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const Original = window.Audio;
    const made: HTMLAudioElement[] = [];
    Object.assign(window, { __audios: made });
    window.Audio = function () {
      const el = new Original();
      made.push(el);
      return el;
    } as unknown as typeof Audio;
  });
});

/** 지금 재생 중인 곡 파일 이름들 (겹치는 동안은 2개) */
const playing = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { __audios: HTMLAudioElement[] }).__audios
      .filter((a) => !a.paused && !a.ended && a.currentTime > 0 && a.src.includes("/bgm/"))
      .map((a) => a.src.split("/").pop()!),
  );

const jumpToEnd = (page: Page) =>
  page.evaluate(() => {
    const a = (window as unknown as { __audios: HTMLAudioElement[] }).__audios.find((a) => !a.paused && a.src.includes("/bgm/"))!;
    a.currentTime = a.duration - 3.5;
  });

test("시작하기를 눌러도 음악은 저절로 켜지지 않는다", async ({ page }) => {
  await startLetter(page);
  await expect(page.getByRole("button", { name: "음악 켜기" })).toBeVisible();
  await page.waitForTimeout(500);
  expect(await playing(page)).toEqual([]);
});

test("음악을 켜면 5곡이 순서대로 겹치며 나오고 처음으로 돌아간다", async ({ page }) => {
  test.setTimeout(120_000);
  await startLetter(page);
  await page.getByRole("button", { name: "음악 켜기" }).click();
  const order = ["1-jingle-bells-calm.mp3", "2-deck-the-halls.mp3", "3-silent-night.mp3", "4-midnight-clear.mp3", "5-angels.mp3"];
  await expect.poll(() => playing(page)).toEqual([order[0]]);
  for (let i = 1; i <= order.length; i++) {
    await jumpToEnd(page);
    const [before, after] = [order[i - 1], order[i % order.length]];
    await expect.poll(async () => (await playing(page)).sort(), { intervals: [100] }).toEqual([before, after].sort());
    await expect.poll(() => playing(page)).toEqual([after]);
  }
});

test("끄면 멈추고, 끈 선택을 기억한다", async ({ page }) => {
  await startLetter(page);
  await page.getByRole("button", { name: "음악 켜기" }).click();
  await expect.poll(() => playing(page)).toHaveLength(1);
  await page.getByRole("button", { name: "음악 끄기" }).click();
  await expect.poll(() => playing(page)).toEqual([]);
  await page.goto("/");
  await page.getByRole("button", { name: "이어서 쓰기" }).click();
  await expect(page).toHaveURL(/\/q$/);
  await expect(page.getByRole("button", { name: "음악 켜기" })).toBeVisible();
});

test("결과 화면에서는 결과 곡이 반복되고, 나가면 질문 곡으로 바뀐다", async ({ page }) => {
  await page.goto("/r/fake-byeol");
  await page.getByRole("button", { name: "음악 켜기" }).click();
  await expect.poll(() => playing(page)).toEqual(["6-we-wish-you.mp3"]);
  await jumpToEnd(page);
  await expect.poll(() => playing(page), { intervals: [100] }).toHaveLength(2);
  await expect.poll(() => playing(page)).toEqual(["6-we-wish-you.mp3"]);
  await page.getByRole("button", { name: "나도 해 보기" }).click();
  await expect.poll(() => playing(page)).toEqual(["1-jingle-bells-calm.mp3"]);
});

test("첫 화면 말풍선: 누르면 음악이 켜지고 사라지며, 일부러 끈 뒤에는 다시 권하지 않는다", async ({ page }) => {
  await page.goto("/");
  const bubble = page.getByRole("button", { name: "소리를 켜 주세요" });
  await bubble.click({ force: true }); // 계속 움직여서 멈추기를 기다리지 않는다
  await expect.poll(() => playing(page)).toEqual(["1-jingle-bells-calm.mp3"]);
  await expect(bubble).toHaveCount(0);
  await page.getByRole("button", { name: "음악 끄기" }).click();
  await expect(bubble).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: "음악 켜기" })).toBeVisible();
  await expect(bubble).toHaveCount(0);
});
