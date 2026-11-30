import { QUESTIONS } from "@/content/questions";
import type { ResultView } from "@/lib/result-view";

// 가짜 데이터 (실제 사람 아님). 8~10단계 화면 확인용, 13단계부터는 테스트 전용.
// 하늘의 답은 docs/질문_초안.md 편지 예시와 같다.

const DATES = { createdAt: "2026-12-20T21:14:00+09:00", expiresAt: "2027-01-19T21:14:00+09:00" };

const a = (questionKey: string, choiceKeys: string[], note = "") => ({ questionKey, choiceKeys, note });

export const FAKE_HANEUL: ResultView = {
  shareCode: "fake-haneul",
  nickname: "하늘",
  ...DATES,
  answers: [
    a("y01_word", ["c01", "c03"]), // 성장, 롤러코스터
    a("y02_self", ["c02"]), // 일단 해보자
    a("y03_support", ["c01"]), // 새벽 산책
    a("y04_myself", ["c06"]), // 끝까지 해냈을 때
    a("y05_scene", ["c01"], "회사 앞에서 받은 문자 한 통"), // 막차 창밖
    a("y06_tired", ["c02"]), // 관계에서의 눈치
    a("y07_newme", ["c02"]), // 숨은 다정함
    a("y08_quit", ["c01"]), // 남과 비교하기
    a("y09_temp", ["c04"]), // 포근함
    a("y10_sentence", ["c01"]), // 그래도 잘 버텼다
    a("m11_energy", ["c05"]), // 좋아하는 사람과 대화할 때
    a("m12_charge", ["c01"]), // 혼자 푹 잔다
    a("m13_drain", ["c01"]), // 무례함
    a("m14_value", ["c09"]), // 배려
    a("m15_cheer", ["c01"]), // 내 이야기를 들어주기
    a("n16_bag", ["c03"]), // 필름 카메라
    a("n17_try", ["c01"], "제주 한 달 살기!"), // 긴 여행
    a("n18_habit", ["c03"]), // 가볍게 산책하기
    a("n19_time", ["c06"]), // 휴식
    a("n20_declutter", ["c01"]), // 안 쓰는 물건
    a("n21_hope", ["c01"]), // 덜 애쓰는 나
    a("n22_allow", ["c01"]), // 죄책감 없이 쉬기
    a("n23_letgo", ["c01"]), // 습관적으로 휴대폰 확인하기
    a("n24_moment", ["c01"]), // 기다리던 여행의 출발일
    a("n25_song", [], "다 괜찮아질 거야"), // 직접 쓰기
  ],
};

export const FAKE_BYEOL: ResultView = {
  shareCode: "fake-byeol",
  nickname: "별",
  ...DATES,
  answers: [
    a("y01_word", ["c01", "c09"]), // 성장, 시작
    a("y02_self", ["c07"]), // 할 수 있어
    a("y03_support", ["c06", "c04"]), // 단톡방, 낮잠
    a("y04_myself", ["c03"]), // 좋아하는 걸 할 때
    a("y05_scene", ["c09"]), // 공항 출국장
    a("y06_tired", ["c01"]), // 끝이 보이지 않는 일
    a("y07_newme", ["c08"]), // 혼자 노는 힘
    a("y08_quit", ["c02"]), // 무리한 약속
    a("y09_temp", ["c04"]), // 포근함
    a("y10_sentence", ["c02"]), // 생각보다 많이 웃었다
    a("m11_energy", ["c03"]), // 무언가를 만들 때
    a("m12_charge", ["c02"]), // 사람을 만난다
    a("m13_drain", ["c03"]), // 재촉
    a("m14_value", ["c09"]), // 배려
    a("m15_cheer", ["c07"]), // 잘할 수 있다고 응원해 주기
    a("n16_bag", ["c01", "c03"]), // 여권, 필름 카메라
    a("n17_try", ["c01"], "오사카 같이 가자"), // 긴 여행
    a("n18_habit", ["c05"]), // 정기적으로 운동하기
    a("n19_time", ["c03"]), // 친구와의 관계
    a("n20_declutter", ["c02"]), // 옷장 속 짐
    a("n21_hope", ["c02"]), // 더 용감한 나
    a("n22_allow", ["c03"]), // 도움 요청하기
    a("n23_letgo", ["c04"]), // 잠을 줄여 일하기
    a("n24_moment", ["c03"]), // 오랜만의 재회
    a("n25_song", [], "새해 복 많이 받아"), // 직접 쓰기
  ],
};

/** 꺾쇠 닉네임이 글자 그대로 보이는지 확인용 (Review Focus 2) */
export const FAKE_ANGLE: ResultView = { ...FAKE_HANEUL, shareCode: "fake-angle", nickname: "<별>" };

/** 하늘과 하나도 겹치지 않는 결과 (T-46): 질문마다 하늘이 고르지 않은 마지막 선택지 하나 */
export const FAKE_DAL: ResultView = {
  ...DATES,
  shareCode: "fake-dal",
  nickname: "달",
  answers: FAKE_HANEUL.answers.map((x) => {
    const q = QUESTIONS.find((q) => q.key === x.questionKey)!;
    if (q.choices.length === 0) return a(x.questionKey, [], ""); // 직접 쓰기 질문은 건너뜀
    const other = [...q.choices].reverse().find((c) => !x.choiceKeys.includes(c.key))!;
    return a(x.questionKey, [other.key]);
  }),
};

const FAKES: Record<string, ResultView> = {
  [FAKE_HANEUL.shareCode]: FAKE_HANEUL,
  [FAKE_BYEOL.shareCode]: FAKE_BYEOL,
  [FAKE_ANGLE.shareCode]: FAKE_ANGLE,
  [FAKE_DAL.shareCode]: FAKE_DAL,
};

/** 화면 확인용 가짜 편지. 배포(production)에서는 꺼 둔다 (ENABLE_FAKE_RESULTS=1이면 켬). */
export function fakeResult(shareCode: string): ResultView | null {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_FAKE_RESULTS !== "1") return null;
  return FAKES[shareCode] ?? null;
}
