# 나의 2026 MVP 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 연말 질문에 답하고, 결과 링크를 주고받아 두 사람의 답을 나란히 보는 웹사이트의 첫 버전(MVP)을 만들고 배포한다.

**Architecture:** Next.js(App Router) 한 프로젝트 안에 화면 3개(`/`, `/q`, `/r/[shareCode]`)와 API 5개(`/api/...`)를 둔다. 질문, 보기, 단어 문구는 코드 안의 콘텐츠 파일에 두고 서버에는 번호만 저장한다. "이 폰의 내 결과", 답하는 중인 임시 답, 초대한 사람은 브라우저 저장소에 두고, 결과와 비교 짝은 Neon PostgreSQL에 Drizzle로 저장한다.

**Tech Stack:** Next.js + TypeScript, Tailwind CSS + shadcn/ui, Neon PostgreSQL, Drizzle ORM, Zod(입력 검사), Vitest(단위·API 테스트), PGlite(테스트·로컬용 데이터베이스), Playwright(브라우저 테스트·스크린샷), GitHub, Vercel(배포 + 매일 자동 삭제 Cron)

**Spec (기준 문서 9개, 모두 `docs/`):** [prd.md](prd.md) · [디자인.md](디자인.md) · [화면흐름도.md](화면흐름도.md) · [기능명세서.md](기능명세서.md) · [와이어프레임.html](와이어프레임.html) · [권한정책.md](권한정책.md) · [erd.md](erd.md) · [api_명세서.md](api_명세서.md) · [qa_테스트_케이스.md](qa_테스트_케이스.md)

---

## 가입·로그인이 필요한 단계 🔑

이 표의 단계에서는 **사용자가 직접** 가입하거나 로그인해야 한다. 작업자는 그 단계에 오면 멈추고 사용자에게 안내한 뒤, 완료했다는 답을 받고 이어간다. 비밀번호, 인증 코드, 결제 정보는 작업자가 입력하지 않는다.

| 단계 | 서비스 | 사용자가 할 일 | 작업자가 받아야 하는 것 |
|---|---|---|---|
| Task 2 | **GitHub** | 가입(이미 있으면 로그인), 빈 저장소 `my-2026` 만들기, 컴퓨터에서 `gh auth login` 로그인 | 저장소 주소 |
| Task 11 | **Neon** | 가입(GitHub 계정으로 가능), 프로젝트 `my-2026` 만들기(지역: Asia Pacific), 연결 주소 복사 | `.env.local`에 넣을 `DATABASE_URL` (사용자가 직접 파일에 붙여넣음) |
| Task 20 | **Vercel** | 가입(GitHub 계정으로 가능), GitHub 저장소 가져오기, 환경 변수 `DATABASE_URL`, `CRON_SECRET` 넣기 | 배포 주소 |

- 1~10단계는 가입 없이 내 컴퓨터에서만 진행한다.
- 12~19단계는 Neon 대신 내 컴퓨터용 데이터베이스(PGlite)로 테스트할 수 있어서, Neon 가입이 늦어져도 막히지 않는다.

## Global Constraints

- 모든 화면 문구, 안내 문구는 [기능명세서.md](기능명세서.md)에 적힌 그대로 쓴다. 바꿔야 하면 기능명세서를 먼저 고친다.
- 닉네임: 앞뒤 공백 제거 후 1~10자.
- 단어: 올해 나를 채운 단어 정확히 5개, 내년에 갖고 싶은 단어 정확히 3개, 중복 없음, 단어 목록에 있는 것만.
- 보기 질문: 8개, 질문마다 보기 1개 선택.
- 한마디: 선택, 최대 40자.
- 대화 질문: 3개. 한마디를 적은 답을 먼저, 모자라면 질문 순서대로.
- 비교 "서로 다른 것": 최대 3개.
- 자동 삭제: 결과마다 만든 날로부터 6개월(`expires_at = created_at + 6개월`), 하루 한 번.
- 결과 링크 번호(`shareCode`): 추측할 수 없게, 영어 소문자+숫자 12자, 암호용 난수로 만든다.
- 주인 확인 비밀값(`ownerToken`): 저장할 때 한 번만 돌려주고, 서버에는 SHA-256으로 바꾼 값만 저장한다. 머리말 이름은 `X-Owner-Token`.
- 받는 개인정보는 닉네임뿐이다. 이름, 연락처, 이메일 칸을 만들지 않는다.
- 개발과 테스트에는 가짜 데이터만 쓴다(하늘, 별, 달).
- 디자인은 [디자인.md](디자인.md)를 따른다: 편지 컨셉, 색 `#FFFFFF` / `#E6F4FA` / `#9DD6E6` / `#1F2A44` / 보조 `#7A8499` / 위험 `#D14343`, 흰 편지지 바탕 + 26px 하늘색 가로줄, 맨 위 항공우편 줄무늬, 가운데 정렬, 큰 제목, 둥근 알약 버튼, 글꼴 Pretendard. 크림·베이지·회색 바탕은 쓰지 않는다. shadcn/ui 컴포넌트는 이 색을 테마 변수로 넣어 쓴다.
- 버튼과 안내 문구는 편지 말투로 정했다(사용자 결정, 2026-11-27). 문구표는 [디자인.md](디자인.md) 6항, 정확한 문구는 기능명세서를 따른다.
- 회원가입, 로그인, 결과 수정, 결과 이미지 저장, 유형 해석, 관계별 질문 세트는 만들지 않는다(PRD 4항 "하지 않는 것").
- 브라우저 저장소를 읽고 쓰는 모든 곳은 실패해도 화면이 멈추지 않아야 한다(T-42).
- 프로젝트 폴더가 OneDrive 안에 있다. `node_modules`, `.next`가 동기화되면 느려질 수 있으므로, 설치가 지나치게 느리면 사용자에게 알리고 멈춘다.

## Review Focus

테스트 케이스(T-번호)에는 없지만 실제 사용자에게 일어나기 쉬운 상황이다. 각 줄의 테스트는 맡은 단계에 넣는다.

1. **한글을 입력하는 도중의 글자 수 제한**: 한글은 자음, 모음을 조합하는 중에 글자 수가 바뀐다. 10자나 40자를 넘는 순간 자르면 마지막 글자가 깨질 수 있다. 조합이 끝난 뒤 자르고 안내해야 한다. → Task 3, Task 6에 `한글 11자 입력 시 10자까지만 남고 깨진 글자 없음` 테스트.
2. **닉네임이나 한마디에 `<`, `>`, 이모지, 줄바꿈**: `<별>`이 글자 그대로 보여야 하고, 줄바꿈은 한 줄로 합쳐 저장해야 한다. → Task 3(닉네임), Task 8(결과 카드 표시), Task 12(저장 시 줄바꿈 정리)에 테스트.
3. **질문 문구가 나중에 바뀌어 옛 결과의 보기 번호가 사라짐**: 질문 문구는 아직 정해지지 않았다. 결과 화면과 비교는 모르는 번호를 건너뛰어야 하고, 멈추면 안 된다. → Task 8, Task 9에 `알 수 없는 optionKey는 건너뜀` 테스트.
4. **두 사람이 거의 동시에 서로의 링크를 여는 경우**: 비교 짝이 두 번 만들어지려 한다. 데이터베이스의 "한 쌍에 한 줄" 규칙으로 하나만 남고, 둘 다 정상 응답을 받아야 한다. → Task 15에 `동시에 두 번 요청해도 짝은 1줄` 테스트.
5. **달마다 날짜 수가 달라서 생기는 6개월 계산 문제**: 8월 31일에 만든 결과는 2월 31일이 없다. 그 달의 마지막 날(2월 28일)로 맞춰야 한다. → Task 11에 `2026-08-31 → 2027-02-28` 테스트.

---

## 파일 구조

| 파일 | 하는 일 |
|---|---|
| `src/content/words.ts` | 단어 목록 24개 (`WORDS: readonly string[]`) |
| `src/content/questions.ts` | 보기 질문 8개: 번호, 제목, 보기(번호+문구+대화 질문) — **가짜 문구**, 나중에 교체 |
| `src/lib/storage.ts` | 브라우저 저장소 읽기·쓰기 (내 결과, 임시 답, 초대한 사람) |
| `src/lib/draft.ts` | 답하는 중인 상태의 모양과 "다음 버튼을 눌러도 되는지" 판단 |
| `src/lib/talk.ts` | 대화 질문 3개 고르기 |
| `src/lib/compare.ts` | 두 결과 비교 (둘 다 고른 것 / 서로 다른 것) |
| `src/lib/validate.ts` | 결과 저장 입력 검사 (Zod) — 화면과 서버가 같이 씀 |
| `src/lib/api-client.ts` | 화면에서 API를 부르는 함수 5개 |
| `src/db/schema.ts` | Drizzle 표 4개 (erd.md) |
| `src/db/client.ts` | 데이터베이스 연결 (Neon 또는 PGlite) |
| `src/server/tokens.ts` | 결과 링크 번호, 비밀값 만들기, 비밀값 바꾸기 |
| `src/server/results.ts` | 저장, 불러오기, 비교 목록, 짝 만들기, 지우기, 기한 지난 것 지우기 |
| `src/server/rate-limit.ts` | 요청 제한 |
| `src/server/errors.ts` | API 오류 응답 (api_명세서.md "안 될 때") |
| `src/app/page.tsx` | ① 시작 화면 |
| `src/app/q/page.tsx` | ② 질문 화면 |
| `src/app/r/[shareCode]/page.tsx` | ③ 결과 화면 (가/나/다) |
| `src/components/*.tsx` | 단어 고르기, 보기 고르기, 기록 카드, 대화 질문, 비교 상자, 공유 창, 지우기 창 |
| `src/app/api/**/route.ts` | API 5개 + 자동 삭제 Cron |
| `tests/unit/*.test.ts` | Vitest 단위·API 테스트 |
| `tests/e2e/*.spec.ts` | Playwright 브라우저 테스트. 테스트 이름은 `T-번호`로 시작 |

**콘텐츠 형태** (`src/content/questions.ts`, Task 4에서 만들고 이후 모든 단계가 씀):

```ts
export type Option = { key: string; label: string; talk: string };
export type OptionQuestion = { key: string; title: string; options: Option[] };
export const OPTION_QUESTIONS: OptionQuestion[]; // 8개, 와이어프레임.html의 가짜 문구 그대로
```

**질문 화면 순서** (`src/lib/draft.ts`): 1단계 올해 단어 5개 → 2~9단계 보기 질문 8개 → 10단계 내년 단어 3개. 총 10단계.

---

### Task 1: 프로젝트 만들고 가짜 데이터로 시작 화면 열기

**완료 조건:** `npm run dev` 후 브라우저에서 `http://localhost:3000`이 열리고 시작 화면(제목 "나의 2026", 닉네임 칸, [편지 쓰기 시작])이 보인다. 375px 폭 스크린샷에서 옆으로 밀리지 않는다(T-29의 시작 화면 부분). **이 단계는 화면이 열리는 것까지만 한다. 버튼은 아직 아무 곳으로도 가지 않는다.**

**Files:**
- Create: Next.js 프로젝트 전체 (`package.json`, `src/app/layout.tsx`, `src/app/page.tsx` 등), `components.json`(shadcn), `src/components/ui/button.tsx`, `src/components/ui/input.tsx`
- Create: `.gitignore`에 `.superpowers/`, `.env*.local` 추가
- Create: `playwright.config.ts`, `tests/e2e/start.spec.ts`

- [ ] **Step 1:** 프로젝트 폴더 루트에 Next.js(TypeScript, Tailwind, App Router, `src/` 폴더)를 만든다. 기존 `docs/`, `.superpowers/`는 건드리지 않는다.
- [ ] **Step 2:** shadcn/ui를 초기화하고 `button`, `input`을 추가한다. `src/app/globals.css`의 테마 변수를 디자인.md 2항 색으로 바꾸고(`--background` 흰색, `--primary` 남색, `--accent` 얼음 하늘색, `--ring` 하늘색, `--radius` 완전히 둥근 버튼), Pretendard 글꼴을 `next/font/local`로 넣는다. 편지지 바탕(하늘색 가로줄)과 맨 위 항공우편 줄무늬를 `src/components/letter-paper.tsx`로 만들어 `layout.tsx`에서 모든 화면을 감싼다.
- [ ] **Step 3:** Playwright를 설치하고 실패하는 테스트를 쓴다.

```ts
test("T-29 시작 화면이 375px에서 열린다", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "올해의 나에게 편지를 써요" })).toBeVisible();
  await expect(page.getByLabel("부를 이름")).toBeVisible();
  await expect(page.getByRole("button", { name: "편지 쓰기 시작" })).toBeVisible();
  expect(await page.evaluate(() => document.body.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "tests/e2e/__shots__/t29-start.png" });
});
```

- [ ] **Step 4:** `npx playwright test start` → FAIL (제목 없음).
- [ ] **Step 5:** `src/app/page.tsx`에 디자인.md 4항의 시작 화면을 만든다: 우표, 큰 제목 "올해의 나에게 편지를 써요", 설명 2줄, 숫자 칸 3개(10 질문 / 10분 정도 / 2명 비교), 닉네임 칸(placeholder "예: 하늘"), 둥근 주 버튼 [편지 쓰기 시작]. `<html lang="ko">`. T-29 테스트의 제목 확인은 `"올해의 나에게 편지를 써요"`로 바꾼다.
- [ ] **Step 6:** `npx playwright test start` → PASS. 스크린샷을 열어 눈으로 확인한다.
- [ ] **Step 7:** `git init` 후 커밋 `feat: 프로젝트 시작과 시작 화면`.

### Task 2: GitHub 저장소 연결 🔑 GitHub

**완료 조건:** GitHub 저장소 `my-2026`에 Task 1 커밋이 올라가 있다. `docs/`가 함께 올라가고 `.superpowers/`, `.env.local`은 올라가지 않는다.

- [ ] **Step 1:** 🔑 사용자에게 안내하고 멈춘다: GitHub 가입·로그인, 빈 저장소 `my-2026` 만들기(공개 여부는 사용자가 결정), 터미널에서 `gh auth login`.
- [ ] **Step 2:** 사용자가 완료했다고 하면 `git remote add origin <주소>` 후 `git push -u origin main`.
- [ ] **Step 3:** `gh repo view --web`이 아니라 `git ls-remote origin`으로 올라간 것을 확인한다.

### Task 3: 닉네임 입력하고 편지 쓰기 시작 (F-01)

**완료 조건:** T-01, T-31, T-32, T-33 + Review Focus 1, 2(닉네임 부분)

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/app/q/page.tsx` (이 단계에서는 "1 / 10"만 보이는 빈 화면)
- Create: `src/lib/nickname.ts`, `tests/unit/nickname.test.ts`, `tests/e2e/nickname.spec.ts`

**Interfaces:**
- Produces: `normalizeNickname(raw: string): { value: string; error: null | "EMPTY" | "TOO_LONG" }` — 앞뒤 공백 제거, 10자 초과면 10자로 자르고 `TOO_LONG`.
- Produces: `/q` 화면은 주소 `?nick=`가 아니라 Task 7의 임시 답(`draft.nickname`)으로 닉네임을 받는다. 이 단계에서는 `sessionStorage` 대신 Task 7 전까지 React 상태 + `router.push("/q")`로 충분하다.

- [ ] **Step 1:** 단위 테스트: `normalizeNickname("  별 ")` → `{value:"별", error:null}`, `"   "` → `EMPTY`, `"가나다라마바사아자차카"`(11자) → `{value:"가나다라마바사아자차", error:"TOO_LONG"}`, `"<별>"` → 그대로 `"<별>"`.
- [ ] **Step 2:** `npx vitest run nickname` → FAIL.
- [ ] **Step 3:** `src/lib/nickname.ts` 구현.
- [ ] **Step 4:** 브라우저 테스트: `T-01`(별 입력 → [편지 쓰기 시작] → "1 / 10"), `T-31`(빈칸이면 버튼 비활성), `T-32`(공백 3개 → 비활성 + "부를 이름을 적어 주세요"), `T-33`(11자 → 10자 + "10자까지 적을 수 있어요"), `한글 11자 입력 시 10자까지만 남고 깨진 글자 없음`(Playwright `page.keyboard.insertText`로 한 글자씩 넣고 마지막 값 확인).
- [ ] **Step 5:** 시작 화면 구현. 글자 수 자르기는 `compositionend` 이후와 `blur` 때 한다. 문구는 기능명세서 F-01 그대로.
- [ ] **Step 6:** `npx vitest run && npx playwright test nickname` → PASS.
- [ ] **Step 7:** 커밋 `feat: 닉네임 입력과 편지 쓰기 시작 (F-01)`, push.

### Task 4: 단어 고르기 (F-03)

**완료 조건:** T-02, T-03, T-34, T-35

**Files:**
- Create: `src/content/words.ts`, `src/content/questions.ts`, `src/lib/draft.ts`, `src/components/word-picker.tsx`
- Modify: `src/app/q/page.tsx`
- Test: `tests/unit/draft.test.ts`, `tests/e2e/words.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  type Draft = { nickname: string; step: number; wordsThisYear: string[]; wordsNextYear: string[];
                 answers: Record<string, { optionKey: string; note: string }> };
  const STEPS: Array<{ kind: "words"; slot: "thisYear" | "nextYear"; need: 5 | 3 } | { kind: "option"; questionKey: string }>; // 10개
  function toggleWord(d: Draft, slot: "thisYear"|"nextYear", word: string): { draft: Draft; error: null | "FULL" };
  function canGoNext(d: Draft): boolean;
  function emptyDraft(nickname: string): Draft;
  ```
- `src/content/words.ts`, `questions.ts`의 문구는 와이어프레임.html의 가짜 문구를 그대로 옮긴다. 파일 맨 위에 `// 가짜 문구: 실제 질문은 사용자와 정한 뒤 교체 (prd.md 8항)`.

- [ ] **Step 1:** 단위 테스트: 5개까지 추가, 6번째는 `FULL`로 거절하고 목록 그대로, 같은 단어 다시 누르면 빠짐, 4개일 때 `canGoNext` false, 5개일 때 true.
- [ ] **Step 2:** FAIL 확인 → `draft.ts` 구현 → PASS 확인.
- [ ] **Step 3:** 브라우저 테스트 `T-02`, `T-03`, `T-34`("단어를 2개 더 골라 주세요"), `T-35`("5개까지 고를 수 있어요. 바꾸려면 하나를 먼저 빼 주세요") → FAIL.
- [ ] **Step 4:** `word-picker.tsx`(shadcn `toggle` 또는 `button` 변형, `aria-pressed`)와 "선택 n / 5" 표시를 만들고 `/q`의 1단계에 붙인다.
- [ ] **Step 5:** PASS 확인, 커밋 `feat: 단어 고르기 (F-03)`, push.

### Task 5: 보기 질문에 답하기 (F-04)

**완료 조건:** T-04, T-36

**Files:**
- Create: `src/components/option-picker.tsx`
- Modify: `src/lib/draft.ts` (`pickOption(d, questionKey, optionKey): Draft`), `src/app/q/page.tsx`
- Test: `tests/unit/draft.test.ts`, `tests/e2e/options.spec.ts`

- [ ] **Step 1:** 단위 테스트: `pickOption` 후 다른 보기를 고르면 바뀜, 고르지 않으면 `canGoNext` false.
- [ ] **Step 2:** FAIL → 구현 → PASS.
- [ ] **Step 3:** 브라우저 테스트 `T-04`, `T-36`("마음에 가까운 것 하나를 골라 주세요") → FAIL → `option-picker.tsx`(shadcn `radio-group`)를 2~9단계에 붙임 → PASS.
- [ ] **Step 4:** 커밋 `feat: 보기 질문 (F-04)`, push.

### Task 6: 한마디 덧붙이기 (F-05)

**완료 조건:** T-05(입력 부분: "9 / 40" 표시), T-06, T-37 + Review Focus 1(한마디 부분)

**Files:**
- Create: `src/components/note-input.tsx`
- Modify: `src/lib/draft.ts` (`setNote(d, questionKey, note): { draft: Draft; error: null | "TOO_LONG" }` — 40자 초과는 40자로 자름)
- Test: `tests/unit/draft.test.ts`, `tests/e2e/note.spec.ts`

- [ ] **Step 1:** 단위 테스트: 41자 → 40자 + `TOO_LONG`, 빈 문자열 허용.
- [ ] **Step 2:** FAIL → 구현 → PASS.
- [ ] **Step 3:** 브라우저 테스트 `T-05`(입력 부분), `T-06`, `T-37`("한 줄(40자)까지 적을 수 있어요"), `한글 41자 입력 시 40자까지만 남고 깨진 글자 없음` → FAIL → 구현(placeholder "결과 링크를 받은 사람이 볼 수 있어요", "n / 40" 표시) → PASS.
- [ ] **Step 4:** 커밋 `feat: 한마디 덧붙이기 (F-05)`, push.

### Task 7: 질문 이동, 진행 표시, 이어하기 (F-06)

**완료 조건:** T-07, T-08, T-09, T-10 + T-42의 저장소 부분(저장소가 막혀도 화면이 멈추지 않음)

**Files:**
- Create: `src/lib/storage.ts`, `tests/unit/storage.test.ts`, `tests/e2e/progress.spec.ts`
- Modify: `src/app/q/page.tsx`, `src/app/page.tsx`

**Interfaces:**
- Produces (`src/lib/storage.ts`, 모든 함수는 예외를 던지지 않음. 저장소가 막혀 있으면 읽기는 `null`, 쓰기는 `false`):
  ```ts
  const KEYS = { draft: "my2026.draft", mine: "my2026.mine", invitedBy: "my2026.invitedBy" };
  type Mine = { shareCode: string; ownerToken: string };
  loadDraft(): Draft | null;  saveDraft(d: Draft): boolean;  clearDraft(): void;
  loadMine(): Mine | null;    saveMine(m: Mine): boolean;    clearMine(): void;
  loadInvitedBy(): string | null; saveInvitedBy(code: string): boolean; clearInvitedBy(): void;
  isStorageAvailable(): boolean;
  ```

- [ ] **Step 1:** 단위 테스트: 저장 후 읽으면 같은 값, `localStorage.setItem`이 예외를 던지게 바꿔도 `saveDraft`가 `false`를 돌려주고 예외 없음, 깨진 JSON이면 `null`.
- [ ] **Step 2:** FAIL → 구현 → PASS.
- [ ] **Step 3:** 브라우저 테스트 `T-07`, `T-08`, `T-09`("하던 질문이 있어요" → [이어서 쓰기] → 4번째), `T-10`([처음부터 쓰기]) → FAIL.
- [ ] **Step 4:** `/q`에 진행 표시("n / 10" + shadcn `progress`), [이전]/[다음], 답이 바뀔 때마다 `saveDraft`. 시작 화면에서 `loadDraft()`가 있으면 이어하기 안내. 마지막 단계의 버튼은 [편지 완성하기](이 단계에서는 아직 아무 데도 가지 않고 비활성 상태로 둔다).
- [ ] **Step 5:** PASS 확인, 커밋 `feat: 질문 이동과 이어하기 (F-06)`, push.

### Task 8: 결과 화면 — 기록 카드와 대화 질문 (F-09, F-10, 가짜 데이터)

**완료 조건:** T-13, T-14, T-15, T-05(결과 카드 부분) + Review Focus 2(`<별>` 표시), 3(모르는 보기 번호)

**Files:**
- Create: `src/lib/talk.ts`, `src/components/record-card.tsx`, `src/components/talk-box.tsx`, `src/app/r/[shareCode]/page.tsx`, `src/lib/fake-results.ts`
- Test: `tests/unit/talk.test.ts`, `tests/unit/record-card.test.tsx`, `tests/e2e/result-card.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  type ResultView = { shareCode: string; nickname: string; wordsThisYear: string[]; wordsNextYear: string[];
                      answers: Array<{ questionKey: string; optionKey: string; note: string }>;
                      createdAt: string; expiresAt: string };   // = api_명세서 A-02 응답
  function pickTalkQuestions(r: ResultView): string[];         // 항상 3개 이하, 모르는 번호는 건너뜀
  ```
- `src/lib/fake-results.ts`: `FAKE_HANEUL: ResultView`, `FAKE_BYEOL: ResultView` (와이어프레임의 하늘, 별 데이터). Task 13에서 실제 API로 바뀌면 테스트 전용으로만 남긴다.

- [ ] **Step 1:** 단위 테스트: 한마디 2개 있는 결과 → 앞 2개가 그 질문의 대화 질문(T-15), 한마디 없으면 질문 순서대로 3개, 모르는 `optionKey`는 건너뛰고 다음 것으로 채움.
- [ ] **Step 2:** FAIL → `talk.ts` 구현 → PASS.
- [ ] **Step 3:** 컴포넌트 테스트: 닉네임 `<별>`이 글자 그대로 보임, 모르는 `optionKey`인 답은 카드에서 빠지고 오류 없음.
- [ ] **Step 4:** 브라우저 테스트: `/r/fake-haneul`에서 `T-13`(제목 "하늘의 2026", 단어 5개, 답 8개, 단어 3개 순서), `T-14`("💬 이런 질문을 받을 수 있어요" + 3개), `T-05`(한마디가 따옴표로) → FAIL.
- [ ] **Step 5:** `/r/[shareCode]` 화면을 `fake-*` 주소일 때 가짜 데이터로 그리게 만들고 카드, 대화 질문을 붙인다. 카드는 디자인.md 4항의 편지 모양(우표, 큰 제목, 단어 라벨, 고른 답에 하늘색 형광펜, 한마디 사진 메모, "From. 닉네임")으로 만든다. "To. ○○에게"는 링크 받은 사람이 볼 때만(Task 13에서 연결). 아래쪽에 "결과는 만든 날로부터 6개월 뒤 자동으로 지워져요".
- [ ] **Step 6:** PASS 확인, 커밋 `feat: 결과 기록 카드와 대화 질문 (F-09, F-10)`, push.

### Task 9: 비교 상자 (F-13, 가짜 데이터)

**완료 조건:** T-25, T-26, T-46 + Review Focus 3(비교 부분)

**Files:**
- Create: `src/lib/compare.ts`, `src/components/compare-box.tsx`
- Test: `tests/unit/compare.test.ts`, `tests/e2e/compare-box.spec.ts`

**Interfaces:**
- Produces:
  ```ts
  type Comparison = { sameWords: string[]; sameAnswers: Array<{ questionKey: string; optionKey: string }>;
                      diffs: Array<{ questionKey: string; a: string; b: string }> }; // diffs 최대 3개
  function compareResults(a: ResultView, b: ResultView): Comparison;
  ```
  `sameWords`는 올해 단어끼리, 내년 단어끼리 겹치는 것(중복 제거).

- [ ] **Step 1:** 단위 테스트: 하늘·별 가짜 데이터 → 겹치는 단어 "쉼", "관계", "여유", 같은 답 질문 목록, 다른 답 최대 3개. 하나도 안 겹치는 두 결과 → 둘 다 빈 목록. 한쪽에만 있는 모르는 번호는 무시.
- [ ] **Step 2:** FAIL → 구현 → PASS.
- [ ] **Step 3:** 브라우저 테스트(가짜 데이터 주소 `/r/fake-haneul?compare=fake-byeol`): `T-25`, `T-26`("링크를 보내서 같이 해보면 여기에 비교가 생겨요"), `T-46`("이번엔 겹치는 답이 없었어요. 서로 다른 한 해를 보냈네요.") → FAIL → 구현 → PASS. (`?compare=`는 이 단계의 가짜 데이터 확인용이고 Task 16에서 없앤다.)
- [ ] **Step 4:** 커밋 `feat: 비교 상자 (F-13)`, push.

### Task 10: 링크 공유 안내 창 (F-11)

**완료 조건:** T-16, T-18, T-43, T-44, T-70(공유 창 부분). T-17(폰 공유 목록)은 실제 폰이 필요해서 Task 20에서 확인한다.

**Files:**
- Create: `src/components/share-dialog.tsx`, `src/lib/share.ts`
- Test: `tests/unit/share.test.ts`, `tests/e2e/share.spec.ts`

**Interfaces:**
- Produces: `shareResult(url: string, nickname: string): Promise<"shared" | "copied" | "manual">` — `navigator.share`가 있으면 공유, 없거나 실패하면 `navigator.clipboard.writeText`, 그것도 실패하면 `"manual"`. 공유 문구: `"{닉네임}의 2026 편지가 도착했어요. 나도 답장 쓰고 같이 이야기해요."`

- [ ] **Step 1:** 단위 테스트: `share`가 없을 때 `"copied"`, 복사가 거절될 때 `"manual"`, 공유 문구 정확히 일치.
- [ ] **Step 2:** FAIL → 구현 → PASS.
- [ ] **Step 3:** 브라우저 테스트 `T-16`, `T-18`(취소, 바깥 누르기), `T-43`(PC: "링크를 복사했어요. 카톡에 붙여넣어 보내 주세요"), `T-44`(복사 거절: 주소 표시 + "아래 주소를 길게 눌러 복사해 주세요"), `T-70`(창에 6개월 안내) → FAIL → shadcn `dialog`(폰에서는 `drawer`)로 구현 → PASS.
- [ ] **Step 4:** 커밋 `feat: 링크 공유 안내 창 (F-11)`, push.

### Task 11: 데이터베이스 표 만들기 🔑 Neon

**완료 조건:** Drizzle 표 4개가 PGlite(테스트)와 Neon(실제)에 모두 만들어진다. 6개월 계산 단위 테스트 통과(T-72의 계산 부분 + Review Focus 5).

**Files:**
- Create: `src/db/schema.ts`, `src/db/client.ts`, `drizzle.config.ts`, `src/server/tokens.ts`, `src/server/dates.ts`, `.env.example`
- Test: `tests/unit/schema.test.ts`, `tests/unit/dates.test.ts`, `tests/unit/tokens.test.ts`, `tests/helpers/test-db.ts`

**Interfaces:**
- Produces (`src/db/schema.ts`, erd.md 그대로):
  - `results`: `id uuid pk default random`, `shareCode text unique not null`, `ownerTokenHash text not null`, `nickname text not null`, `invitedByResultId uuid null references results(id) on delete set null`, `createdAt timestamptz not null default now()`, `expiresAt timestamptz not null`
  - `resultWords`: `resultId uuid references results(id) on delete cascade`, `kind text check in ('this_year','next_year')`, `word text`, `position int`
  - `resultAnswers`: `resultId uuid references results(id) on delete cascade`, `questionKey text`, `optionKey text`, `note text not null default ''`
  - `resultPairs`: `id uuid pk`, `resultAId`, `resultBId` (둘 다 `on delete cascade`), `madeBy text check in ('invite','link_open')`, `createdAt`, **unique(resultAId, resultBId)**, check `resultAId < resultBId`
- Produces (`src/db/client.ts`): `getDb(): Db` — `DATABASE_URL`이 `pglite:`로 시작하면 PGlite, 아니면 Neon(serverless 드라이버).
- Produces (`tests/helpers/test-db.ts`): `createTestDb(): Promise<Db>` — 메모리 PGlite에 마이그레이션 적용.
- Produces (`src/server/dates.ts`): `addSixMonths(d: Date): Date` — 그 달에 같은 날이 없으면 그 달 마지막 날.
- Produces (`src/server/tokens.ts`): `newShareCode(): string`(12자 `[a-z0-9]`), `newOwnerToken(): string`(32바이트 base64url), `hashToken(t: string): string`(SHA-256 hex).

- [ ] **Step 1:** 단위 테스트: `addSixMonths(2026-12-20)` → `2027-06-20`, `addSixMonths(2026-08-31)` → `2027-02-28`; `newShareCode()`가 12자 정규식에 맞고 1000번 만들어도 겹치지 않음; `hashToken`은 같은 입력에 같은 값, 원문과 다름.
- [ ] **Step 2:** 표 테스트: `createTestDb()` 후 결과 1개와 단어·답을 넣고 결과를 지우면 단어·답·짝이 함께 사라짐; 같은 짝 두 번 넣으면 unique 오류; 초대한 결과를 지우면 초대받은 결과의 `invitedByResultId`가 `null`.
- [ ] **Step 3:** FAIL → 구현 → `npx drizzle-kit generate` → PASS.
- [ ] **Step 4:** 🔑 사용자에게 안내하고 멈춘다: Neon 가입, 프로젝트 `my-2026`(Asia Pacific) 만들기, 연결 주소를 `.env.local`의 `DATABASE_URL=`에 **사용자가 직접** 붙여넣기. 작업자는 연결 주소를 대화에 옮겨 적지 않는다.
- [ ] **Step 5:** `npx drizzle-kit migrate` → Neon에 표 4개 생성 확인(`npx drizzle-kit studio` 또는 Neon 콘솔에서 사용자가 확인).
- [ ] **Step 6:** 커밋 `feat: 데이터베이스 표 (erd.md)`, push. `.env.local`이 커밋되지 않았는지 `git status`로 확인.

### Task 12: 결과 저장 API와 [편지 완성하기] (A-01, F-07, F-02)

**완료 조건:** T-11, T-12, T-38, T-39, T-42, T-47, T-48, T-51, T-72 + Review Focus 2(줄바꿈 정리)

**Files:**
- Create: `src/lib/validate.ts`, `src/server/errors.ts`, `src/server/results.ts`(createResult), `src/app/api/results/route.ts`, `src/lib/api-client.ts`
- Modify: `src/app/q/page.tsx`
- Test: `tests/unit/validate.test.ts`, `tests/unit/api-results-post.test.ts`, `tests/e2e/save.spec.ts`

**Interfaces:**
- Consumes: Task 11의 `getDb`, `newShareCode`, `newOwnerToken`, `hashToken`, `addSixMonths`; Task 7의 `saveMine`, `clearDraft`, `loadInvitedBy`.
- Produces:
  ```ts
  const resultInputSchema: z.ZodType<ResultInput>; // api_명세서 A-01 "보내는 데이터" 규칙 그대로, 한마디의 줄바꿈은 공백으로 바꿈
  function createResult(db: Db, input: ResultInput, now?: Date): Promise<{ shareCode: string; ownerToken: string; pairedWith: string[] }>;
  function apiError(status: number, code: ApiErrorCode): Response; // message는 api_명세서 표 그대로
  api.createResult(input): Promise<{ ok: true; data } | { ok: false; error: ApiErrorCode; message: string }>;
  ```
  `pairedWith`는 이 단계에서 항상 `[]`(초대 연결은 Task 14).

- [ ] **Step 1:** 단위 테스트(`validate`): 닉네임 빈칸 → `INVALID_NICKNAME`, 단어 4개·목록에 없는 "행운" → `INVALID_WORDS`, 없는 보기 → `INVALID_ANSWERS`, 한마디 41자 → `NOTE_TOO_LONG`, 줄바꿈 → 공백.
- [ ] **Step 2:** API 테스트(`createTestDb`로 route handler 직접 호출): 정상 → 201, `shareCode` 12자, `ownerToken` 있음, DB에 `ownerTokenHash`만 있고 원문 없음, `2026-12-20` 저장 → `expiresAt 2027-06-20`(T-72). 잘못된 입력 4종 → 400과 정확한 `error`(T-47, T-48).
- [ ] **Step 3:** FAIL → 구현 → PASS.
- [ ] **Step 4:** 브라우저 테스트(`DATABASE_URL=pglite:./.data/e2e`로 dev 서버): `T-11`, `T-12`, `T-38`(Playwright `context.setOffline(true)` → 안내, 다시 켜고 [다시 시도] → 성공), `T-39`(두 번 클릭 → 요청 1번), `T-42`(저장소 막음 → 결과는 만들어지고 안내 문구), `T-51` → FAIL.
- [ ] **Step 5:** [편지 완성하기]에 연결: 저장 중 "편지를 마무리하고 있어요…" + 비활성, 성공하면 `saveMine` → `clearDraft` → `/r/{shareCode}`로 이동. 실패하면 기능명세서 F-07 문구. 시작 화면의 [내 편지 보기]는 `loadMine()`이 있을 때만.
- [ ] **Step 6:** PASS 확인, 커밋 `feat: 결과 저장 (A-01, F-07)`, push.

### Task 13: 결과 불러오기 API와 결과 화면 종류 (A-02, F-08)

**완료 조건:** T-19, T-40, T-41, T-52, T-53, T-55, T-61, T-62

**Files:**
- Create: `src/app/api/results/[shareCode]/route.ts`(GET)
- Modify: `src/server/results.ts`(getResult), `src/lib/api-client.ts`, `src/app/r/[shareCode]/page.tsx`
- Test: `tests/unit/api-results-get.test.ts`, `tests/e2e/result-view.spec.ts`

**Interfaces:**
- Produces: `getResult(db, shareCode): Promise<ResultView | null>`, `api.getResult(code)`, `decideView(code: string, mine: Mine | null): "mine" | "other-with-mine" | "other-only"` (`src/lib/view.ts`, 화면흐름도의 ③-가/③-나/③-다).

- [ ] **Step 1:** API 테스트: 있는 결과 → 200, 응답 키가 정확히 `shareCode, nickname, wordsThisYear, wordsNextYear, answers, createdAt, expiresAt`뿐(T-53: `id`, `ownerTokenHash`, `invitedBy`, 짝 정보 없음), 없는 번호 → 404 `NOT_FOUND`.
- [ ] **Step 2:** 단위 테스트 `decideView` 3가지.
- [ ] **Step 3:** FAIL → 구현 → PASS.
- [ ] **Step 4:** 브라우저 테스트(새 브라우저 컨텍스트 = 다른 폰): `T-19`, `T-40`, `T-41`, `T-52`, `T-55`, `T-61`, `T-62` → FAIL.
- [ ] **Step 5:** `/r/[shareCode]`를 실제 API로 바꾼다. ③-가는 [편지 부치기], ③-다는 [나도 답장 쓰기](이 단계에서는 동작 없음), ③-나는 비교 자리만 비워 둔다. 가짜 데이터 주소(`fake-*`)는 없앤다.
- [ ] **Step 6:** PASS 확인, 커밋 `feat: 결과 불러오기와 화면 종류 (A-02, F-08)`, push.

### Task 14: 나도 답장 쓰기 (F-12)

**완료 조건:** T-20, T-21, T-45

**Files:**
- Modify: `src/app/r/[shareCode]/page.tsx`, `src/app/page.tsx`, `src/server/results.ts`(createResult의 초대 연결)
- Test: `tests/unit/api-results-post.test.ts`(초대 부분), `tests/e2e/invite.spec.ts`

- [ ] **Step 1:** API 테스트: `invitedByShareCode`가 있는 결과 → `results.invitedByResultId` 저장, `resultPairs`에 `madeBy='invite'` 1줄, 응답 `pairedWith=[하늘 코드]`; 없는 코드 → 저장은 되고 `pairedWith=[]`(T-45).
- [ ] **Step 2:** FAIL → 구현 → PASS.
- [ ] **Step 3:** 브라우저 테스트 `T-20`("하늘이 보낸 질문이에요"), `T-21`(끝내면 응답 `pairedWith`에 하늘. 비교 상자 표시는 Task 16에서 확인) → FAIL → [나도 답장 쓰기]가 `saveInvitedBy` 후 `/`로 이동, 시작 화면이 초대 안내 표시, 저장 성공 후 `clearInvitedBy` → PASS.
- [ ] **Step 4:** 커밋 `feat: 나도 답장 쓰기 (F-12)`, push.

### Task 15: 비교 짝 만들기 API와 ③-나 (A-04, F-08, F-13)

**완료 조건:** T-22, T-27, T-28, T-49, T-54, T-59, T-60 + Review Focus 4

**Files:**
- Create: `src/app/api/pairs/route.ts`, `src/server/owner.ts`
- Modify: `src/server/results.ts`(createPair), `src/lib/api-client.ts`, `src/app/r/[shareCode]/page.tsx`
- Test: `tests/unit/api-pairs.test.ts`, `tests/e2e/pair.spec.ts`

**Interfaces:**
- Produces: `requireOwner(db, shareCode, token: string | null): Promise<{ resultId: string } | Response>` — 비밀값이 없거나 틀리면 401 `NOT_OWNER`, 결과가 없으면 404. Task 16, 17도 이 함수를 쓴다.
- Produces: `createPair(db, myId, otherShareCode, madeBy): Promise<{ created: boolean }>` — 작은 id를 `resultAId`에, unique 충돌이면 `created:false`.

- [ ] **Step 1:** API 테스트: 정상 → 201(T-60), 다시 → 200 `alreadyPaired:true`(T-28), 같은 결과 → 400 `SAME_RESULT`(T-49), 비밀값 없음·남의 비밀값 → 401(T-59), `Promise.all`로 두 번 동시에 → 짝 1줄, 둘 다 200 또는 201(Review Focus 4).
- [ ] **Step 2:** FAIL → 구현 → PASS.
- [ ] **Step 3:** 브라우저 테스트 `T-22`, `T-27`, `T-54`(결과 없는 폰에서는 비교 상자, 별의 답 없음) → FAIL → ③-나에서 A-04를 부르고, 성공하면 `compareResults(내 결과, 상대 결과)`로 비교 상자를 그림 → PASS.
- [ ] **Step 4:** 커밋 `feat: 비교 짝 만들기 (A-04)`, push.

### Task 16: 내 비교 목록 API와 ③-가 비교 (A-03, F-13)

**완료 조건:** T-23, T-24, T-56, T-57, T-58, T-21(비교 상자 표시 부분)

**Files:**
- Create: `src/app/api/results/[shareCode]/comparisons/route.ts`
- Modify: `src/server/results.ts`(getComparisons), `src/lib/api-client.ts`, `src/app/r/[shareCode]/page.tsx`
- Test: `tests/unit/api-comparisons.test.ts`, `tests/e2e/comparisons.spec.ts`

**Interfaces:**
- Produces: `getComparisons(db, resultId): Promise<Array<ResultView & { pairedAt: string }>>` — 짝 상대들, 짝 생긴 순서.

- [ ] **Step 1:** API 테스트: 주인 → 200 + 상대 목록(T-56), 비밀값 없음 → 401(T-57), 남의 비밀값 → 401(T-58), 짝 2개 → 2개(T-24).
- [ ] **Step 2:** FAIL → 구현 → PASS.
- [ ] **Step 3:** 브라우저 테스트 `T-21`(비교 상자), `T-23`, `T-24` → FAIL → ③-가에서 A-03을 불러 짝마다 비교 상자, 짝이 없으면 빈 안내 → PASS. Task 9의 `?compare=` 임시 기능을 지운다.
- [ ] **Step 4:** 커밋 `feat: 내 비교 목록 (A-03)`, push.

### Task 17: 내 편지 지우기 (A-05, F-14)

**완료 조건:** T-64, T-65, T-66, T-67, T-68, T-69, T-70(③-가 부분), T-73, T-74, T-75, T-76, T-77, T-78

**Files:**
- Create: `src/components/delete-dialog.tsx`
- Modify: `src/app/api/results/[shareCode]/route.ts`(DELETE), `src/server/results.ts`(deleteResult), `src/lib/api-client.ts`, `src/app/r/[shareCode]/page.tsx`, `src/app/page.tsx`
- Test: `tests/unit/api-results-delete.test.ts`, `tests/e2e/delete.spec.ts`

**Interfaces:**
- Consumes: Task 15의 `requireOwner`.
- Produces: `deleteResult(db, resultId): Promise<void>` — `results` 한 줄만 지우면 나머지는 DB 연쇄 삭제(Task 11).

- [ ] **Step 1:** API 테스트: 주인 → 200 `deleted:true`, 이후 GET 404, 단어·답·짝 0줄(T-66, T-67), 다시 지우기 → 404(T-74), 비밀값 없음·남의 비밀값 → 401 + 결과 그대로(T-76, T-77), 초대한 결과 삭제 후 초대받은 결과는 GET 200(T-75).
- [ ] **Step 2:** FAIL → 구현 → PASS.
- [ ] **Step 3:** 브라우저 테스트 `T-64`, `T-65`, `T-66`, `T-68`, `T-69`, `T-70`, `T-73`(오프라인 → "지우지 못했어요…"), `T-74`(두 탭 → "이미 지워진 편지예요"), `T-78`(③-나, ③-다에 버튼 없음) → FAIL.
- [ ] **Step 4:** ③-가에 [내 편지 지우기](빨간 글씨, 보조 버튼)와 shadcn `alert-dialog` 확인 창. 성공하면 `clearMine` → `/`로 이동 → "편지를 지웠어요"(shadcn `sonner`).
- [ ] **Step 5:** PASS 확인, 커밋 `feat: 내 편지 지우기 (A-05, F-14)`, push.

### Task 18: 6개월 뒤 자동 삭제 (F-14)

**완료 조건:** T-71

**Files:**
- Create: `src/app/api/cron/expire/route.ts`, `vercel.json`
- Modify: `src/server/results.ts`(deleteExpired), `docs/api_명세서.md`("자동 삭제" 절)
- Test: `tests/unit/expire.test.ts`

**Interfaces:**
- Produces: `deleteExpired(db, now: Date): Promise<number>` — `expiresAt <= now`인 결과를 지우고 지운 개수를 돌려줌.
- `GET /api/cron/expire`: 머리말 `Authorization: Bearer ${CRON_SECRET}`가 맞을 때만 실행, 아니면 401. `vercel.json`의 `crons`에 하루 한 번(`0 18 * * *` = 한국 시간 새벽 3시).

- [ ] **Step 1:** 테스트: 어제 기한 1개, 내일 기한 1개 → `deleteExpired` 결과 1, 기한 지난 것만 사라지고 단어·답·짝도 사라짐(T-71). 비밀값 없는 요청 → 401.
- [ ] **Step 2:** FAIL → 구현 → PASS.
- [ ] **Step 3:** `docs/api_명세서.md`의 "자동 삭제 (API 아님)" 절을 고친다: "Vercel이 하루 한 번 `/api/cron/expire`를 부른다. 서버만 아는 `CRON_SECRET`이 있어야 실행되므로 밖에서는 쓸 수 없다."
- [ ] **Step 4:** 커밋 `feat: 6개월 자동 삭제 (F-14)`, push.

### Task 19: 너무 많은 요청 막기 (429)

**완료 조건:** T-50, T-63

**Files:**
- Create: `src/server/rate-limit.ts`
- Modify: 모든 `src/app/api/**/route.ts`(cron 제외)
- Test: `tests/unit/rate-limit.test.ts`, `tests/e2e/rate-limit.spec.ts`

**Interfaces:**
- Produces: `checkRate(key: string, limit: number, windowMs: number, now?: number): boolean`
- 한도(이 계획에서 정함): A-02 결과 불러오기 1분에 60번, A-01 저장 1분에 10번, 나머지 1분에 30번. 기준은 요청 IP(`x-forwarded-for` 첫 값).
- 한계: 서버 한 대의 메모리에만 세므로 Vercel에서 여러 대로 나뉘면 정확하지 않다. MVP에서는 받아들이고, 문제가 생기면 "다음에 할 것"으로 옮긴다.

- [ ] **Step 1:** 단위 테스트: 60번까지 true, 61번째 false, 1분 지나면 다시 true.
- [ ] **Step 2:** FAIL → 구현 → PASS.
- [ ] **Step 3:** 브라우저/API 테스트 `T-50`(429 + "잠시 후 다시 시도해 주세요."), `T-63`(없는 번호 반복 → 404 다음 429) → FAIL → 각 API 맨 앞에 붙임 → PASS. 테스트에서는 한도를 환경 변수로 낮출 수 있게 한다(`RATE_LIMIT_SCALE`).
- [ ] **Step 4:** 커밋 `feat: 요청 제한`, push.

### Task 20: Vercel 배포와 전체 확인 🔑 Vercel

**완료 조건:** 배포 주소에서 T-17(실제 폰 공유 목록), T-29, T-30 통과 + qa_테스트_케이스.md T-01~T-78 전체를 배포 주소 기준으로 한 번 실행한 결과를 `docs/qa_결과.md`에 기록.

- [ ] **Step 1:** 🔑 사용자에게 안내하고 멈춘다: Vercel 가입(GitHub 계정), `my-2026` 저장소 가져오기, 환경 변수 `DATABASE_URL`(Neon 주소)과 `CRON_SECRET`(작업자가 만든 무작위 값을 사용자가 붙여넣음) 입력, 배포.
- [ ] **Step 2:** 배포 주소를 받아 `PLAYWRIGHT_BASE_URL=<배포 주소> npx playwright test`를 실행한다(데이터는 가짜 이름으로 만들고, 끝나면 테스트로 만든 결과를 A-05로 지운다).
- [ ] **Step 3:** 375px·1280px, 라이트·다크 스크린샷을 화면마다 찍어 확인한다(T-29, T-30).
- [ ] **Step 4:** 사용자에게 폰으로 배포 주소를 열어 [편지 부치기] → [부치기]를 눌러 카톡 공유 목록이 뜨는지 확인해 달라고 요청한다(T-17).
- [ ] **Step 5:** Vercel 대시보드에서 Cron이 등록됐는지 사용자와 확인한다.
- [ ] **Step 6:** `docs/qa_결과.md`에 T-번호별 통과/실패를 적고, 실패한 것은 고친 뒤 다시 확인한다. 커밋 `docs: QA 결과`, push.

---

## 단계와 테스트 케이스 대응표

| 단계 | 기능 | 완료 조건 |
|---|---|---|
| 1 | 시작 화면 열기 | T-29(시작 화면) |
| 2 | GitHub 🔑 | push 확인 |
| 3 | F-01 | T-01, T-31, T-32, T-33 |
| 4 | F-03 | T-02, T-03, T-34, T-35 |
| 5 | F-04 | T-04, T-36 |
| 6 | F-05 | T-05(입력), T-06, T-37 |
| 7 | F-06 | T-07, T-08, T-09, T-10, T-42(저장소) |
| 8 | F-09, F-10 | T-05(카드), T-13, T-14, T-15 |
| 9 | F-13 비교 계산 | T-25, T-26, T-46 |
| 10 | F-11 | T-16, T-18, T-43, T-44, T-70(공유 창) |
| 11 | DB 🔑 Neon | T-72(계산) |
| 12 | A-01, F-07, F-02 | T-11, T-12, T-38, T-39, T-42, T-47, T-48, T-51, T-72 |
| 13 | A-02, F-08 | T-19, T-40, T-41, T-52, T-53, T-55, T-61, T-62 |
| 14 | F-12 | T-20, T-21(저장), T-45 |
| 15 | A-04 | T-22, T-27, T-28, T-49, T-54, T-59, T-60 |
| 16 | A-03 | T-21(비교 상자), T-23, T-24, T-56, T-57, T-58 |
| 17 | A-05, F-14 | T-64~T-69, T-70(③-가), T-73~T-78 |
| 18 | 자동 삭제 | T-71 |
| 19 | 요청 제한 | T-50, T-63 |
| 20 | 배포 🔑 Vercel | T-17, T-29, T-30, 전체 |
