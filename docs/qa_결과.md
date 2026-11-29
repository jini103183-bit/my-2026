# 나의 2026 — QA 결과

> 기준: [qa_테스트_케이스.md](qa_테스트_케이스.md) · 작성일: 2026-11-29
> **로컬**: 브라우저 테스트(Playwright) 89개 + 단위 테스트(Vitest) 183개 모두 통과 (커밋 505f46d)
> **배포**: 맨 아래 "배포 확인" 절

## 케이스별 결과

| 번호 | 관련 | 무엇 | 결과 | 확인한 테스트 |
|---|---|---|---|---|
| T-01 | F-01, F-06 | 닉네임 입력 후 시작 | ✅ 통과 | e2e/nickname.spec.ts |
| T-02 | F-03 | 단어 질문에서 3개 고르기 | ✅ 통과 | e2e/words.spec.ts |
| T-03 | F-03 | 고른 단어 취소 | ✅ 통과 | e2e/words.spec.ts |
| T-04 | F-04 | 보기 질문에서 여러 개 고르기 | ✅ 통과 | e2e/options.spec.ts |
| T-05 | F-05 | 한마디 덧붙이기 | ✅ 통과 | e2e/note.spec.ts e2e/result-letter.spec.ts |
| T-06 | F-05 | 한마디 비워 두기 | ✅ 통과 | e2e/note.spec.ts |
| T-07 | F-06 | 이전으로 돌아가기 | ✅ 통과 | e2e/progress.spec.ts |
| T-08 | F-06 | 첫 질문에서 이전 버튼 | ✅ 통과 | e2e/progress.spec.ts |
| T-09 | F-06 | 이어서 쓰기 | ✅ 통과 | e2e/progress.spec.ts |
| T-10 | F-06 | 처음부터 하기 | ✅ 통과 | e2e/progress.spec.ts |
| T-11 | F-07, A-01 | 결과 만들기 | ✅ 통과 | unit/api-results-post.test.ts e2e/save.spec.ts |
| T-12 | F-02 | 이 폰이 내 결과를 기억 | ✅ 통과 | e2e/save.spec.ts |
| T-13 | F-09 | 코멘트 편지 내용 | ✅ 통과 | e2e/result-letter.spec.ts |
| T-14 | F-10 | 대화 질문 3개 (내 결과) | ✅ 통과 | e2e/result-letter.spec.ts |
| T-15 | F-10 | 대화 질문 고르는 순서 | ✅ 통과 | unit/talk.test.ts |
| T-16 | F-11 | 링크 공유 안내 창 | ✅ 통과 | e2e/share.spec.ts |
| T-17 | F-11 | 폰 공유 기능 | ⏳ 사용자 확인 필요 — 실제 폰에서 [부치기]로 카톡 공유 목록이 뜨는지 | — |
| T-18 | F-11 | 안내 창 취소 | ✅ 통과 | e2e/share.spec.ts |
| T-19 | F-08, A-02 | 결과 없는 폰에서 상대 링크 열기 | ✅ 통과 | e2e/result-view.spec.ts |
| T-20 | F-12 | 나도 답장 쓰기 → 시작 | ✅ 통과 | e2e/invite.spec.ts |
| T-21 | F-12, F-13, A-01 | 초대받아 끝내면 비교가 생김 | ✅ 통과 | unit/api-results-post.test.ts e2e/comparisons.spec.ts e2e/invite.spec.ts |
| T-22 | F-08, F-13, A-04 | 내 결과 있는 폰에서 상대 링크 열기 | ✅ 통과 | e2e/pair.spec.ts |
| T-23 | F-13, A-03 | 짝은 양쪽 모두에게 보임 | ✅ 통과 | unit/api-comparisons.test.ts e2e/comparisons.spec.ts |
| T-24 | F-13 | 여러 명과 비교 | ✅ 통과 | unit/api-comparisons.test.ts e2e/comparisons.spec.ts |
| T-25 | F-13 | 비교 상자 내용 | ✅ 통과 | e2e/compare-box.spec.ts |
| T-26 | F-13 | 비교한 사람 없음 | ✅ 통과 | e2e/compare-box.spec.ts |
| T-27 | F-08 | ③-나에서 내 결과로 | ✅ 통과 | e2e/pair.spec.ts |
| T-28 | A-04 | 같은 짝 다시 만들기 | ✅ 통과 | unit/api-pairs.test.ts e2e/pair.spec.ts |
| T-29 | 화면 전체 | 폰 화면 크기 | ✅ 통과 | e2e/deploy.spec.ts e2e/start.spec.ts |
| T-30 | 화면 전체 | 다크 모드 | ✅ 통과 | e2e/deploy.spec.ts |
| T-31 | F-01 | 닉네임 비움 | ✅ 통과 | e2e/nickname.spec.ts |
| T-32 | F-01 | 닉네임 공백만 | ✅ 통과 | e2e/nickname.spec.ts |
| T-33 | F-01 | 닉네임 11자 | ✅ 통과 | e2e/nickname.spec.ts |
| T-34 | F-03 | 하나도 안 고름 | ✅ 통과 | e2e/words.spec.ts |
| T-35 | F-03, F-04 | 너무 많이 고름 | ✅ 통과 | e2e/options.spec.ts e2e/words.spec.ts |
| T-36 | F-04 | 보기 안 고름 | ✅ 통과 | e2e/options.spec.ts |
| T-37 | F-05 | 한마디 41자 | ✅ 통과 | e2e/note.spec.ts |
| T-38 | F-07 | 인터넷 끊김 | ✅ 통과 | e2e/save.spec.ts |
| T-39 | F-07 | 편지 완성하기 두 번 누름 | ✅ 통과 | e2e/save.spec.ts |
| T-40 | F-08, A-02 | 없는 링크 | ✅ 통과 | unit/api-results-get.test.ts e2e/result-view.spec.ts e2e/save.spec.ts |
| T-41 | F-08 | 결과 불러오기 실패 | ⚠ 일부 — 서버 500 응답은 단위 테스트, "결과를 불러오지 못했어요" 화면은 자동 테스트 없음 | unit/api-results-get.test.ts |
| T-42 | F-02 | 브라우저 저장이 막힘 | ✅ 통과 | unit/storage.test.ts e2e/progress.spec.ts e2e/save.spec.ts |
| T-43 | F-11 | 공유 기능 없는 PC | ✅ 통과 | unit/share.test.ts e2e/share.spec.ts |
| T-44 | F-11 | 복사도 실패 | ✅ 통과 | unit/share.test.ts e2e/share.spec.ts |
| T-45 | F-12 | 초대한 결과가 사라짐 | ✅ 통과 | unit/api-results-post.test.ts e2e/invite.spec.ts |
| T-46 | F-13 | 겹치는 답이 없음 | ✅ 통과 | unit/compare.test.ts e2e/compare-box.spec.ts |
| T-47 | A-01 | 화면을 거치지 않은 잘못된 저장 | ✅ 통과 | unit/api-results-post.test.ts unit/validate.test.ts |
| T-48 | A-01 | 그 질문에 없는 번호 | ✅ 통과 | unit/api-results-post.test.ts unit/validate.test.ts |
| T-49 | A-04 | 내 결과와 짝 만들기 | ✅ 통과 | unit/api-pairs.test.ts |
| T-50 | 전체 | 요청이 너무 많음 | ✅ 한도는 단위 테스트, 화면 안내는 429 흉내 | unit/rate-limit.test.ts e2e/rate-limit.spec.ts |
| T-51 | A-01 | 누구나 | ✅ 통과 | unit/api-results-post.test.ts e2e/save.spec.ts |
| T-52 | A-02 | 링크 가진 사람 | ✅ 통과 | unit/api-results-get.test.ts |
| T-53 | A-02 | 링크 가진 사람 | ✅ 통과 | unit/api-results-get.test.ts |
| T-54 | F-08 | 링크 가진 사람 | ✅ 통과 | e2e/pair.spec.ts |
| T-55 | F-08 | 링크 가진 사람 | ✅ 통과 | e2e/result-view.spec.ts |
| T-56 | A-03 | 주인 | ✅ 통과 | unit/api-comparisons.test.ts |
| T-57 | A-03 | 링크 가진 사람 | ✅ 통과 | unit/api-comparisons.test.ts |
| T-58 | A-03 | 링크 가진 사람 | ✅ 통과 | unit/api-comparisons.test.ts |
| T-59 | A-04 | 링크 가진 사람 | ✅ 통과 | unit/api-pairs.test.ts |
| T-60 | A-04 | 주인 | ✅ 통과 | unit/api-pairs.test.ts |
| T-61 | F-02 | 주인 | ✅ 통과 | e2e/result-view.spec.ts |
| T-62 | F-08 | 주인 | ✅ 통과 | e2e/result-view.spec.ts |
| T-63 | A-02 | 누구나 | ✅ 단위 테스트(404 다음 429) | unit/rate-limit.test.ts |
| T-64 | F-14 | 지우기 확인 창 | ✅ 통과 | e2e/delete.spec.ts |
| T-65 | F-14 | 지우기 취소 | ✅ 통과 | e2e/delete.spec.ts |
| T-66 | F-14, A-05 | 지우기 | ✅ 통과 | unit/api-results-delete.test.ts e2e/delete.spec.ts |
| T-67 | F-14, A-02 | 지운 링크 열기 | ✅ 통과 | unit/api-results-delete.test.ts e2e/delete.spec.ts |
| T-68 | F-14, F-13 | 비교 상대 화면에서 사라짐 | ✅ 통과 | e2e/delete.spec.ts |
| T-69 | F-14 | 지운 뒤 다시 하기 | ✅ 통과 | e2e/delete.spec.ts |
| T-70 | F-14 | 30일 안내 | ✅ 통과 | e2e/share.spec.ts |
| T-71 | F-14, A-02 | 자동 삭제 | ✅ 단위 테스트 — 배포 Cron은 CRON_SECRET 설정 뒤 동작 | unit/expire.test.ts |
| T-72 | A-01 | 자동 삭제 날짜 | ✅ 통과 | unit/api-results-post.test.ts unit/dates.test.ts |
| T-73 | F-14 | 지우는 중 인터넷 끊김 | ✅ 통과 | e2e/delete.spec.ts |
| T-74 | F-14, A-05 | 이미 지워진 결과 | ✅ 통과 | unit/api-results-delete.test.ts e2e/delete.spec.ts |
| T-75 | F-12 | 초대한 사람이 지움 | ✅ 통과 | unit/api-results-delete.test.ts e2e/delete.spec.ts |
| T-76 | A-05 | 비밀값 없이 지우기 | ✅ 통과 | unit/api-results-delete.test.ts |
| T-77 | A-05 | 남의 비밀값으로 지우기 | ✅ 통과 | unit/api-results-delete.test.ts |
| T-78 | F-14 | 링크 받은 사람에게 지우기 버튼 없음 | ✅ 통과 | e2e/delete.spec.ts |
| T-79 | F-06 | 두 번째 장 | ✅ 통과 | e2e/progress.spec.ts |
| T-80 | F-06 | 11번에서 이전 | ✅ 통과 | e2e/progress.spec.ts |
| T-81 | F-06 | 질문 문장에 시점 없음 | ✅ 통과 | unit/questions.test.ts e2e/words.spec.ts |
| T-82 | F-09 | 여러 개 고른 보기의 코멘트 | ✅ 통과 | unit/letter.test.ts |
| T-83 | F-09 | 바뀐 문구의 옛 결과 | ✅ 통과 | unit/letter.test.ts |
| T-84 | F-15 | AI 프롬프트 복사 | ✅ 통과 | e2e/ai-prompt.spec.ts |
| T-85 | F-15 | 복사가 막힘 | ✅ 통과 | e2e/ai-prompt.spec.ts |
| T-86 | F-15 | 남의 결과에는 버튼 없음 | ✅ 통과 | e2e/result-view.spec.ts |

## 배포 확인

- **주소**: https://my-2026-nine.vercel.app (2026-11-29, 커밋 e6f96d5)
- **서버 지역**: 서울(icn1) — 응답 헤더 `x-vercel-id: icn1::…`로 확인
- **데이터베이스**: Neon 무료, 싱가포르(ap-southeast-1). Vercel에서 고를 수 있는 Neon 지역 중 서울과 가장 가까운 곳(서울·도쿄는 목록에 없음). 빌드 때 마이그레이션 실행.
- **자동 테스트** (`PLAYWRIGHT_BASE_URL=https://my-2026-nine.vercel.app npx playwright test`): 6개 모두 통과
  - T-29 시작 화면 375 / 390 / 1280px: 옆으로 밀리지 않음 ✅
  - T-30 다크 모드에서도 밝은 바탕에 남색 글씨 ✅
  - 가짜 편지(fake-*)는 배포에서 열리지 않음 ✅
  - 핵심 흐름(하늘 저장 → 부치기 창 → 별 답장 → 서로의 비교 → 둘 다 지우기) ✅ — 테스트 편지는 끝에 지움
- **수동 확인**
  - 없는 링크 API → 404 안내 문구 ✅
  - 자동 삭제(cron) 주소는 비밀값 없이 부르면 401 ✅
- **남은 것 (사용자)**
  - Vercel 환경 변수에 `CRON_SECRET` 추가 후 다시 배포 → 30일 지난 편지 자동 삭제가 켜짐
  - T-17 실제 폰에서 [편지 부치기] → 카카오톡 등 공유 창 확인
