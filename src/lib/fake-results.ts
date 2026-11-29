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
    a("y02_words", ["c02"]), // 일단 해보자
    a("y03_support", ["c01"]), // 새벽 산책
    a("y04_myself", ["c06"]), // 끝까지 해냈을 때
    a("y05_scene", ["c01"], "회사 앞에서 받은 문자 한 통"), // 막차 창밖
    a("y06_tired", ["c02"]), // 관계
    a("y07_newme", ["c02"]), // 숨은 다정함
    a("y08_quit", ["c01"]), // 남과 비교하기
    a("y09_temp", ["c04"]), // 포근함
    a("y10_sentence", ["c01"]), // 그래도 잘 버텼다
    a("n11_bag", ["c03"]), // 필름 카메라
    a("n12_try", ["c01"], "제주 한 달 살기!"), // 긴 여행
    a("n13_place", ["c01"]), // 바다
    a("n14_time", ["c06"]), // 쉼
    a("n15_lessen", ["c01"]), // 걱정
    a("n16_hope", ["c01"]), // 덜 애쓰는 나
    a("n17_gift", ["c01"]), // 손편지
    a("n18_say", ["c02"]), // 쉬어도 돼
    a("n19_season", ["c01"]), // 이른 봄
    a("n20_message", ["c01"]), // 고마워
    a("m21_energy", ["c03"]), // 다정함
    a("m22_charge", ["c01"]), // 혼자 푹 잔다
    a("m23_drain", ["c01"]), // 무례함
    a("m24_friends", ["c03"]), // 다정한 사람
    a("m25_value", ["c09"]), // 배려
  ],
};

export const FAKE_BYEOL: ResultView = {
  shareCode: "fake-byeol",
  nickname: "별",
  ...DATES,
  answers: [
    a("y01_word", ["c01", "c09"]), // 성장, 시작
    a("y02_words", ["c04"]), // 고마워
    a("y03_support", ["c06", "c04"]), // 단톡방, 낮잠
    a("y04_myself", ["c03"]), // 좋아하는 걸 할 때
    a("y05_scene", ["c09"]), // 공항 출국장
    a("y06_tired", ["c01"]), // 일
    a("y07_newme", ["c08"]), // 혼자 노는 힘
    a("y08_quit", ["c02"]), // 무리한 약속
    a("y09_temp", ["c04"]), // 포근함
    a("y10_sentence", ["c02"]), // 생각보다 많이 웃었다
    a("n11_bag", ["c01", "c03"]), // 여권, 필름 카메라
    a("n12_try", ["c01"], "오사카 같이 가자"), // 긴 여행
    a("n13_place", ["c03"]), // 처음 가는 도시
    a("n14_time", ["c03"]), // 친구
    a("n15_lessen", ["c02"]), // 야근
    a("n16_hope", ["c02"]), // 더 용감한 나
    a("n17_gift", ["c07"]), // 여행 티켓
    a("n18_say", ["c04"]), // 같이 하자
    a("n19_season", ["c02"]), // 한여름 바다
    a("n20_message", ["c06"]), // 같이 가자
    a("m21_energy", ["c07"]), // 모험
    a("m22_charge", ["c02"]), // 사람을 만난다
    a("m23_drain", ["c03"]), // 재촉
    a("m24_friends", ["c07"]), // 분위기 메이커
    a("m25_value", ["c09"]), // 배려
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
