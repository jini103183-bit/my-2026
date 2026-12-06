---
name: db-admin
description: 연말 질문 서비스(BYE 2026, HI 2027)의 DB에 쌓인 결과(results)를 목록으로 보고, 새로 등록하고, 이름·보관 기한·한마디를 고치고, 지운다. 사용자가 "결과 목록 보여줘", "OO 결과 지워줘", "보관 기한 늘려줘", "테스트용 항목 하나 만들어줘"처럼 DB 내용을 보거나 바꿔 달라고 할 때 쓴다.
---

# db-admin — 결과 DB 등록·수정·삭제

관리 화면(`/admin`)과 **같은 API**(`/api/admin/results`)를 부른다. 그래서 화면과 같은 DB, 같은 입력 검사(이름 1~10자, 한마디 40자 등)를 그대로 따른다. DB에 직접 SQL을 쓰지 않는다(내 컴퓨터의 연습용 DB는 한 프로그램만 열 수 있어서 개발 서버를 통해야 한다).

## 준비

- 개발 서버가 켜져 있어야 한다: `npm run dev` (기본 주소 http://localhost:3000)
- 다른 주소면 `ADMIN_BASE_URL`, 배포된 곳이면 `ADMIN_TOKEN` 환경 변수를 넣는다. 비밀값은 사용자에게 받아 환경 변수로만 넘기고 화면에 다시 적지 않는다.

## 명령 (프로젝트 폴더에서)

```bash
node scripts/admin-db.mjs list [검색어]                 # 목록 (이름으로 찾기)
node scripts/admin-db.mjs get <shareCode>               # 하나 자세히 (답 포함)
node scripts/admin-db.mjs create --nickname 진이 [--expires 2027-01-31]
node scripts/admin-db.mjs update <shareCode> [--nickname 새이름] [--expires 2027-02-01] [--note "y01_word=새 한마디" ...]
node scripts/admin-db.mjs delete <shareCode> --yes
```

결과는 JSON으로 나온다. 실패하면 `오류: <상태> <메시지>`를 내고 1로 끝난다.

## 지킬 것

- **지우기는 되돌릴 수 없다.** 사용자에게 어떤 항목(이름·shareCode)을 지울지 말하고 "네"를 받은 뒤에만 `--yes`를 붙인다. 답과 비교 짝도 함께 지워진다.
- 여러 개를 한꺼번에 바꾸거나 지우기 전에는 먼저 `list`로 대상을 보여 주고 확인받는다.
- `--note`의 질문 번호는 `get`에서 보이는 `questionKey`를 쓴다. 답이 없는 항목(관리자가 새로 만든 항목)은 한마디를 고칠 게 없다.
- 끝나면 무엇을 바꿨는지 한두 줄로 알려 준다.
