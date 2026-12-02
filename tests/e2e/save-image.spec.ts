import { readFileSync, writeFileSync } from "node:fs";
import { devices, expect, test, type Page } from "@playwright/test";
import { asOwnerOf } from "./helpers";

// [이미지 저장]: 기기마다 갤러리까지 가장 짧은 길로 가는지, 그리고 실제로 저장된 PNG 파일이 영수증 전체를 담고 있는지 확인한다.
const shots = "tests/e2e/__shots__";
const PAD = 28;
const RATIO = 2;

const UA = {
  android: devices["Pixel 7"].userAgent,
  ios: devices["iPhone 14"].userAgent,
  kakao: `${devices["iPhone 14"].userAgent} KAKAOTALK 10.8.0`,
};

async function openMyReceipt(page: Page) {
  await asOwnerOf(page, "fake-haneul");
  await page.goto("/r/fake-haneul");
  const receipt = page.getByRole("article", { name: "하늘의 2026 기록" });
  await expect(receipt).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  return receipt.evaluate((el: HTMLElement) => ({ w: el.offsetWidth, h: el.offsetHeight }));
}

/** 디스크에 저장된 파일 자체를 본다: PNG 서명, 크기, 그리고 다시 그려 위·가운데·아래에 글자가 있는지 */
async function checkSavedPng(page: Page, path: string, receipt: { w: number; h: number }) {
  const buf = readFileSync(path);
  expect([...buf.subarray(0, 8)]).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  expect(buf.subarray(12, 16).toString("ascii")).toBe("IHDR");
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  expect(Math.abs(width - (receipt.w + PAD * 2) * RATIO)).toBeLessThanOrEqual(2);
  expect(Math.abs(height - (receipt.h + PAD * 2) * RATIO)).toBeLessThanOrEqual(2);
  expect(buf.length).toBeGreaterThan(20_000);

  const ink = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, c.width, c.height);
    const bands = [0, 0, 0];
    let total = 0;
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        if (data[i] + data[i + 1] + data[i + 2] < 600) {
          total++;
          bands[Math.min(2, Math.floor((y / c.height) * 3))]++;
        }
      }
    }
    return { ratio: total / (c.width * c.height), bands: bands.map((n) => n / ((c.width * c.height) / 3)) };
  }, buf.toString("base64"));
  expect(ink.ratio).toBeGreaterThan(0.01); // 빈 흰 그림이 아니다
  for (const band of ink.bands) expect(band).toBeGreaterThan(0.002); // 위·가운데·아래 어디도 비지 않았다 (잘리지 않았다)
}

test.describe("컴퓨터", () => {
  test("[이미지 저장]을 누르면 창 없이 바로 PNG가 내려받아진다", async ({ page }) => {
    const receipt = await openMyReceipt(page);
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "이미지 저장" }).click()]);
    expect(download.suggestedFilename()).toBe("bye2026-receipt.png");
    const path = `${shots}/saved-receipt-desktop.png`;
    await download.saveAs(path);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("status").filter({ hasText: "갤러리에 저장했어요" })).toBeVisible();
    await checkSavedPng(page, path, receipt);
  });
});

test.describe("안드로이드 크롬", () => {
  test.use({ userAgent: UA.android, viewport: { width: 412, height: 915 }, hasTouch: true, isMobile: true });
  test("바로 내려받아져 갤러리 Download 앨범으로 간다", async ({ page }) => {
    const receipt = await openMyReceipt(page);
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "이미지 저장" }).click()]);
    expect(download.suggestedFilename()).toBe("bye2026-receipt.png");
    const path = `${shots}/saved-receipt-android.png`;
    await download.saveAs(path);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("status").filter({ hasText: "갤러리에 저장했어요" })).toBeVisible();
    await checkSavedPng(page, path, receipt);
  });
});

test.describe("아이폰 사파리", () => {
  test.use({ userAgent: UA.ios, viewport: { width: 390, height: 844 }, hasTouch: true });

  test("공유 시트에 PNG 파일 한 장을 넘긴다 (→ '이미지 저장'으로 사진 앱에)", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __shared: { name: string; type: string; b64: string } | null };
      w.__shared = null;
      navigator.canShare = () => true;
      navigator.share = async (data?: ShareData) => {
        const f = data!.files![0];
        const bytes = new Uint8Array(await f.arrayBuffer());
        let bin = "";
        for (const b of bytes) bin += String.fromCharCode(b);
        w.__shared = { name: f.name, type: f.type, b64: btoa(bin) };
      };
    });
    const receipt = await openMyReceipt(page);
    await page.getByRole("button", { name: "이미지 저장" }).click();
    await page.waitForFunction(() => (window as unknown as { __shared: unknown }).__shared !== null);
    const shared = await page.evaluate(() => (window as unknown as { __shared: { name: string; type: string; b64: string } }).__shared);
    expect(shared.name).toBe("bye2026-receipt.png");
    expect(shared.type).toBe("image/png");
    const path = `${shots}/saved-receipt-ios.png`;
    writeFileSync(path, Buffer.from(shared.b64, "base64"));
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await checkSavedPng(page, path, receipt);
  });

  test("공유 시트를 닫으면(취소) 아무 창도 뜨지 않는다", async ({ page }) => {
    await page.addInitScript(() => {
      navigator.canShare = () => true;
      navigator.share = async () => {
        throw new DOMException("cancel", "AbortError");
      };
    });
    await openMyReceipt(page);
    await page.getByRole("button", { name: "이미지 저장" }).click();
    await expect(page.getByRole("button", { name: "이미지 저장" })).toBeEnabled();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("공유가 안 되면 이미지를 창에 띄운다", async ({ page }) => {
    await page.addInitScript(() => {
      navigator.canShare = () => false;
    });
    await openMyReceipt(page);
    await page.getByRole("button", { name: "이미지 저장" }).click();
    const dialog = page.getByRole("dialog", { name: "이미지 저장" });
    await expect(dialog.getByText("이미지를 길게 눌러 '사진에 저장'을 눌러 주세요.")).toBeVisible();
    await expect(dialog.getByRole("img", { name: "내 영수증 이미지" })).toBeVisible();
  });
});

test.describe("카카오톡 안 브라우저", () => {
  test.use({ userAgent: UA.kakao, viewport: { width: 390, height: 844 }, hasTouch: true });
  test("이미지를 창에 띄워 길게 눌러 저장, 바깥 브라우저로 열기 링크도", async ({ page }) => {
    const receipt = await openMyReceipt(page);
    await page.getByRole("button", { name: "이미지 저장" }).click();
    const dialog = page.getByRole("dialog", { name: "이미지 저장" });
    await expect(dialog.getByText("이미지를 길게 눌러 '사진에 저장'을 눌러 주세요.")).toBeVisible();
    const src = await dialog.getByRole("img", { name: "내 영수증 이미지" }).getAttribute("src");
    expect(src).toMatch(/^data:image\/png;base64,/);
    const path = `${shots}/saved-receipt-kakao.png`;
    writeFileSync(path, Buffer.from(src!.split(",")[1], "base64"));
    await checkSavedPng(page, path, receipt);
    const external = dialog.getByRole("link", { name: "다른 브라우저로 열기" });
    await expect(external).toHaveAttribute("href", `kakaotalk://web/openExternal?url=${encodeURIComponent(page.url())}`);
    // 창 안의 [이미지 내려받기]도 영문 이름 PNG
    const [download] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("link", { name: "이미지 내려받기" }).click()]);
    expect(download.suggestedFilename()).toBe("bye2026-receipt.png");
    await page.screenshot({ path: `${shots}/save-image-dialog-390.png` });
  });
});
