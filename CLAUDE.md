@AGENTS.md

# 다른 윈도우 컴퓨터에서 이 프로젝트 돌리기

아래 버전은 2026-12-06에 원래 작업 컴퓨터(Windows 11 Pro)에 실제로 설치되어 있던 버전이다. 같은 버전이 가장 안전하고, 적어도 큰 번호(앞자리)는 맞춘다.

## 1. 꼭 설치할 프로그램

| 프로그램 | 버전 | 쓰는 곳 | 설치 |
|---|---|---|---|
| Node.js | 26.13.1 | 웹사이트 실행·빌드 전부 | https://nodejs.org (설치하면 npm도 같이 깔림) |
| npm | 11.20.0 | 라이브러리 설치 | Node.js에 포함 |
| Git | 2.56.1 (Git for Windows) | 코드 받기·올리기 | https://git-scm.com |

## 2. 하는 일에 따라 필요한 프로그램

| 프로그램 | 버전 | 언제 필요한가 |
|---|---|---|
| GitHub CLI (`gh`) | 2.104.0 | GitHub 작업(PR 등)을 명령으로 할 때 |
| FFmpeg (gyan.dev full build) | 9.1 | `shorts/` 영상 만들기·렌더 (ffprobe 포함) |
| Python | 3.13.17 | 영상 작업 보조 도구용 (웹사이트에는 필요 없음) |
| yt-dlp | 2026.10.26 | 영상 자료 받기 (웹사이트에는 필요 없음) |
| Playwright 브라우저 | chromium-1255 | `npm run test:e2e` 화면 테스트 |

- Playwright 브라우저는 라이브러리 설치 뒤 `npx playwright install chromium`으로 받는다.
- 영상 도구 HyperFrames는 따로 설치하지 않는다. `shorts/bye2026/package.json`이 `npx --yes hyperframes@0.10.15`로 그때그때 받아 쓴다.
- Vercel CLI는 쓰지 않는다. 배포는 GitHub에 올리면 Vercel이 알아서 한다 (`vercel.json`: 서울 지역 `icn1`, 매일 18:00 UTC 만료 정리 cron).

## 3. 라이브러리 (npm)

프로젝트 폴더에서 `npm install` 한 번이면 `package-lock.json`대로 아래가 전부 같은 버전으로 깔린다. 하나씩 설치할 필요 없다.

### 실행에 쓰는 것 (dependencies)

| 이름 | 설치된 버전 | 하는 일 |
|---|---|---|
| next | 16.4.6 | 웹 프레임워크 (AGENTS.md 경고: 예전 Next.js와 다름) |
| react / react-dom | 19.3.0 | 화면 만들기 |
| @base-ui/react | 1.9.0 | 버튼·대화상자 같은 기본 부품 |
| shadcn | 4.23.1 | UI 부품 생성 도구 (`components.json`) |
| class-variance-authority | 0.7.1 | 부품 모양 변형 |
| cn | 0.5.2 | class 이름 합치기 |
| tw-animate-css | 1.4.0 | 움직임 효과 |
| lucide-react | 1.82.0 | 아이콘 |
| html-to-image | 1.11.13 | 영수증을 그림으로 저장 |
| drizzle-orm | 0.45.4 | 데이터베이스 다루기 |
| @electric-sql/pglite | 0.6.1 | 내 컴퓨터 연습용 DB (`.data/dev`) |
| @neondatabase/serverless | 1.2.2 | 배포용 DB (Neon) 연결 |
| zod | 4.6.7 | 입력값 검사 |
| pretendard | 1.3.9 | Pretendard 글꼴 (관리 화면) |

### 개발에만 쓰는 것 (devDependencies)

| 이름 | 설치된 버전 |
|---|---|
| tailwindcss / @tailwindcss/turbopack | 4.3.3 |
| typescript | 5.9.3 |
| @types/node | 24.19.4 |
| @types/react | 19.3.3 |
| @types/react-dom | 19.3.0 |
| eslint | 9.39.5 |
| eslint-config-next | 16.4.6 |
| drizzle-kit | 0.31.11 |
| vitest | 5.1.2 |
| @playwright/test | 1.65.1 |

## 4. 글꼴

컴퓨터에 따로 설치할 글꼴은 없다. 모두 자동으로 받아지거나 프로젝트 안에 들어 있다.

| 글꼴 | 어디서 오나 | 쓰는 곳 |
|---|---|---|
| Nanum Gothic Coding (400·700) | `next/font/google` — 빌드할 때 자동으로 받음 (인터넷 필요) | 기본 글씨 (영수증 프린터 느낌) |
| Doto (900) | `next/font/google` — 자동 | 영어 제목 도트 글씨 |
| Pretendard Variable | npm `pretendard` 패키지 | 관리 화면(`/admin`), TDS 부품 |
| Malgun Gothic(맑은 고딕) 등 시스템 글꼴 | 윈도우에 기본으로 있음 | 대체 글꼴 |
| Pretendard(Regular·SemiBold·Bold·ExtraBold), Doto-Black (woff2) | `shorts/bye2026/assets/fonts/`에 파일로 포함 | 쇼츠 영상 |

## 5. 처음 설정 순서

```powershell
git clone <저장소 주소>
cd <폴더>
npm install
Copy-Item .env.example .env.local
npm run dev
```

브라우저에서 http://localhost:3000 을 연다. 연습용 DB(`DATABASE_URL=pglite:./.data/dev`)는 가입 없이 바로 된다.

## 6. 환경 변수 (`.env.local`, GitHub에 안 올라감)

| 이름 | 필요할 때 |
|---|---|
| `DATABASE_URL` | 항상. 내 컴퓨터는 `pglite:./.data/dev`, 배포는 Neon 주소 |
| `ADMIN_TOKEN` | 배포된 관리 화면·`scripts/admin-db.mjs`를 쓸 때 |
| `ADMIN_BASE_URL` | `admin-db.mjs`가 localhost:3000이 아닌 곳을 볼 때 |
| `CRON_SECRET` | 배포 환경의 만료 정리 cron |
| `RATE_LIMIT_SCALE` | 요청 제한 조절 (선택) |
| `ENABLE_FAKE_RESULTS` | 가짜 결과 보기 (개발용, 선택) |

비밀값은 원래 컴퓨터나 Vercel 설정에서 직접 옮긴다. 이 파일에 적지 않는다.

## 7. 주의

- 프로젝트가 OneDrive 폴더 안에 있으면 `node_modules`·`.next` 동기화 때문에 느리거나 파일 잠김 오류가 날 수 있다. 새 컴퓨터에서는 OneDrive 밖(예: `C:\dev\`)에 두는 것이 낫다.
- `node_modules`, `.next`, `.data`는 옮기지 말고 새로 만든다 (`npm install`, `npm run dev`).
