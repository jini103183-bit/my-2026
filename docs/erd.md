# 나의 2026 — ERD (데이터 저장 구조)

> 기준 문서: [prd.md](prd.md), [화면흐름도.md](화면흐름도.md), [기능명세서.md](기능명세서.md), [권한정책.md](권한정책.md), [와이어프레임.html](와이어프레임.html) · 작성일: 2026-11-27
> 저장소: Neon PostgreSQL (서버). 회원가입이 없으므로 "사람" 표는 없고, **결과 한 개 = 한 사람의 한 번 참여**로 본다.

## 그림

```mermaid
erDiagram
    results ||--o{ result_words : "고른 단어"
    results ||--o{ result_answers : "보기 질문 답"
    results ||--o{ result_pairs : "비교 짝 (한쪽)"
    results ||--o{ result_pairs : "비교 짝 (다른 쪽)"
    results |o--o{ results : "초대한 사람"

    results {
        uuid id PK "내부 번호"
        string share_code UK "결과 링크 주소 (추측 불가, 예: k3x9q7m2vt8p)"
        string owner_token_hash "이 폰이 주인인지 확인하는 비밀값 (원문은 폰에만)"
        string nickname "부를 이름, 1~10자"
        uuid invited_by_result_id FK "누구 링크로 '나도 답장 쓰기' 했는지 (없으면 비움)"
        timestamp created_at "결과 만든 때"
        timestamp expires_at "자동 삭제할 때 = 만든 때 + 6개월"
    }

    result_words {
        uuid result_id FK "어느 결과의 단어인지"
        string kind "this_year(올해 5개) / next_year(내년 3개)"
        string word "고른 단어"
        int position "고른 순서"
    }

    result_answers {
        uuid result_id FK "어느 결과의 답인지"
        string question_key "질문 번호 (예: q1_moment)"
        string option_key "고른 보기 번호 (예: unexpected_comfort)"
        string note "한마디 덧붙이기, 최대 40자 (없으면 비움)"
    }

    result_pairs {
        uuid id PK "내부 번호"
        uuid result_a_id FK "두 결과 중 하나 (번호가 작은 쪽)"
        uuid result_b_id FK "두 결과 중 다른 하나 (번호가 큰 쪽)"
        string made_by "invite(나도 답장 쓰기) / link_open(내 결과 있는 폰에서 링크 열기)"
        timestamp created_at "짝이 생긴 때"
    }
```

## 표마다 한 줄 설명

| 표 | 한 줄 설명 | 관련 기능 |
|---|---|---|
| `results` | 한 사람이 한 번 끝까지 한 결과. 닉네임, 결과 링크 주소, 누구 초대로 왔는지, 자동 삭제할 때를 담는다. | F-01, F-07, F-08, F-12, F-14 |
| `result_words` | 결과마다 고른 단어 8개(올해 5개, 내년 3개)를 한 줄씩 담는다. | F-03, F-09, F-13 |
| `result_answers` | 결과마다 보기 질문 8개의 답과 한마디를 한 줄씩 담는다. | F-04, F-05, F-09, F-10, F-13 |
| `result_pairs` | 서로 비교할 수 있게 연결된 두 결과. 한 쌍은 한 줄만 있다. | F-07, F-08, F-13 |

## 서버에 저장하지 않는 것

| 무엇 | 어디에 | 이유 |
|---|---|---|
| 질문 문구, 보기 문구, 대화 질문 문구 | 서비스 코드 안 | 모든 사람에게 같고 운영 중 바뀌지 않는다. 표에는 번호(`question_key`, `option_key`)만 저장한다. |
| 이 폰의 내 결과 (결과 번호 + 주인 확인 비밀값) | 이 폰의 브라우저 | 회원가입 없이 "내 결과인지"를 알기 위해 (F-02). |
| 답하는 중인 임시 답 (이어하기) | 이 폰의 브라우저 | 끝내기 전에는 서버에 보내지 않는다 (F-06). |
| 초대한 사람 (나도 답장 쓰기를 누른 순간) | 이 폰의 브라우저 → 끝낼 때 `invited_by_result_id`로 저장 | F-12. |
| 이름, 연락처, 이메일 등 | 저장하지 않음 | PRD 6항: 닉네임만 받는다. |

## 이 문서에서 새로 정한 것

- **주인 확인 비밀값(`owner_token_hash`)**: 결과 링크 주소는 남에게 보여주는 값이라서, "이 폰이 주인인가"는 링크와 별개인 비밀값으로 확인한다. 비밀값 원문은 주인의 폰에만 두고, 서버에는 알아볼 수 없게 바꾼 값만 둔다. 이 값이 없으면 링크를 가진 누구나 남의 결과로 비교 짝을 만들 수 있다.
- **비교 짝은 한 쌍에 한 줄**: 하늘-별과 별-하늘을 따로 저장하지 않는다. 번호가 작은 쪽을 `result_a_id`에 넣어서 같은 짝이 두 번 생기지 않게 한다.
- **질문 내용은 코드에, 답은 번호로**: 질문 문구가 아직 정해지지 않았으므로 나중에 문구를 고쳐도 저장된 답이 깨지지 않게 번호로 저장한다.

## 결과 지우기 (2026-11-27 확정)

[권한정책.md](권한정책.md) 기준: 주인이 직접 지우거나(F-14, A-05), 만든 날로부터 6개월 뒤 자동으로 지운다.

- **완전히 지운다**: "지운 표시"(`deleted_at`)를 남기지 않고 줄 자체를 없앤다. 그래서 `deleted_at` 칸은 뺐다.
- **함께 지워진다**: `results` 한 줄을 지우면 그 결과의 `result_words`, `result_answers`, 그 결과가 들어간 `result_pairs`가 자동으로 함께 지워진다(연쇄 삭제).
- **초대한 사람이 지워지면**: 그 사람 링크로 들어온 결과는 남기고 `invited_by_result_id`만 비운다.
- **자동 삭제**: 하루 한 번 `expires_at`이 지난 결과를 찾아 지운다. `expires_at`은 결과를 만들 때 `created_at + 6개월`로 넣는다.
