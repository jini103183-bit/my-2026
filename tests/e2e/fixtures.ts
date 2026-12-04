import { test as base, type Browser } from "@playwright/test";

// 테스트는 입장 화면(전광판)을 이미 지나온 상태로 시작한다. 입장 화면 자체는 entrance.spec.ts에서 따로 확인한다.
export * from "@playwright/test";

const ENTERED = () => {
  try {
    sessionStorage.setItem("my2026.entered", "1");
  } catch {
    // 저장소를 막는 테스트에서는 각자 [입장하기]를 누른다
  }
};

export const test = base.extend<{ freshEntrance: boolean }, { browser: Browser }>({
  // 이 값을 true로 두면 입장 화면부터 시작한다
  freshEntrance: [false, { option: true }],
  page: async ({ page, freshEntrance }, provide) => {
    // 입장 표시를 이 탭에서 처음 한 번만 지운다(새로고침해도 다시 지우지 않게 window.name에 남긴다)
    if (freshEntrance)
      await page.addInitScript(() => {
        if (window.name !== "entrance-reset") {
          sessionStorage.removeItem("my2026.entered");
          window.name = "entrance-reset";
        }
      });
    await provide(page);
  },
  browser: [
    async ({ browser }, provide) => {
      // 기본 폰과 테스트 안에서 새로 여는 폰(browser.newContext) 모두 입장 화면을 건너뛴다
      const open = browser.newContext.bind(browser);
      browser.newContext = async (...args) => {
        const ctx = await open(...args);
        await ctx.addInitScript(ENTERED);
        return ctx;
      };
      await provide(browser);
    },
    { scope: "worker" },
  ],
});
